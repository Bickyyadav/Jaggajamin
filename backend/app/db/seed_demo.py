"""Idempotent demo data seeder for JaggaJamin Nepal using Cloudinary + PostgreSQL (NeonDB)."""

import asyncio
from datetime import datetime, timezone
from decimal import Decimal
import logging
import struct
import zlib

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.constants import (
    AreaUnit,
    FacingDirection,
    FurnishingStatus,
    HomepageSectionType,
    InquiryStatus,
    InquiryType,
    ListingType,
    LocationType,
    MenuLocation,
    OwnershipType,
    PageStatus,
    PropertyCondition,
    PropertyStatus,
    PropertyType,
    SidebarPosition,
    SidebarWidgetType,
    UserRole,
)
from app.core.logging import setup_logging
from app.core.security import hash_password
from app.db.init_db import seed_admin, seed_default_site_settings, seed_roles_and_permissions
from app.db.session import dispose_engine, get_session_factory
from app.integrations.cloudinary import is_cloudinary_configured, upload_bytes_to_cloudinary
from app.models.agent import Agent
from app.models.banner import Banner
from app.models.category import Category
from app.models.favorite import Favorite
from app.models.homepage_section import HomepageSection
from app.models.inquiry import Inquiry
from app.models.location import Location
from app.models.media import Media
from app.models.menu import Menu, MenuItem
from app.models.page import Page
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.sidebar import SidebarItem
from app.models.user import User

logger = logging.getLogger(__name__)


def _hex_to_rgb(color: str) -> tuple[int, int, int]:
    cleaned = color.lstrip("#")
    return (int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16))


def _render_gradient_png(bg1: str, bg2: str, accent: str, width: int = 320, height: int = 180) -> bytes:
    """Render a valid architectural gradient PNG in memory without writing local files."""
    r1, g1, b1 = _hex_to_rgb(bg1)
    r2, g2, b2 = _hex_to_rgb(bg2)
    ra, ga, ba = _hex_to_rgb(accent)

    rows = bytearray()
    for y in range(height):
        rows.append(0)  # filter type 0
        ty = y / max(1, height - 1)
        for x in range(width):
            tx = x / max(1, width - 1)
            t = 0.55 * tx + 0.45 * ty
            r = int(r1 + (r2 - r1) * t)
            g = int(g1 + (g2 - g1) * t)
            b = int(b1 + (b2 - b1) * t)
            # Subtle geometric accent band
            if int(height * 0.72) <= y <= int(height * 0.75) and int(width * 0.15) <= x <= int(width * 0.85):
                r, g, b = ra, ga, ba
            rows.extend((r, g, b))

    def _chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", crc)

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(rows), level=6)
    return b"\x89PNG\r\n\x1a\n" + _chunk(b"IHDR", ihdr) + _chunk(b"IDAT", idat) + _chunk(b"IEND", b"")


async def _ensure_cloudinary_asset(
    db: AsyncSession,
    *,
    file_name: str,
    folder: str,
    alt_text: str,
    bg1: str,
    bg2: str,
    accent: str,
    uploaded_by=None,
) -> dict[str, str]:
    """Return an existing Cloudinary Media record or upload an in-memory PNG to Cloudinary."""
    existing = (
        await db.execute(
            select(Media)
            .where(Media.file_name == file_name)
            .order_by(Media.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if existing is not None and existing.url.startswith("http") and existing.public_id:
        return {"url": existing.url, "public_id": existing.public_id}

    if not is_cloudinary_configured():
        raise RuntimeError(
            "Cloudinary must be configured in backend/.env before seeding demo images."
        )

    png_bytes = _render_gradient_png(bg1, bg2, accent)
    cloud_res = await upload_bytes_to_cloudinary(png_bytes, f"demo/{folder}")
    media = Media(
        file_name=file_name,
        url=cloud_res["url"],
        public_id=cloud_res["public_id"],
        mime_type="image/png",
        file_size=len(png_bytes),
        folder=f"demo/{folder}",
        alt_text=alt_text,
        uploaded_by=uploaded_by,
    )
    db.add(media)
    await db.flush()
    return {"url": media.url, "public_id": media.public_id or ""}


async def ensure_demo_cloudinary_images(
    db: AsyncSession,
    *,
    uploaded_by=None,
) -> dict[str, dict[str, str]]:
    """Ensure every demo image exists in Cloudinary and is tracked in the Media table."""
    specs: list[tuple[str, str, str, str, str, str]] = [
        ("banner-hero-1.png", "banners", "Himalayan Luxury & Heritage Homes", "#0F172A", "#0D7A5F", "#34D399"),
        ("banner-hero-2.png", "banners", "Prime Land & Hospitality Investments", "#064E3B", "#1E293B", "#FBBF24"),
        ("hotel-thamel-1.png", "properties", "Himalayan Heritage Boutique Hotel", "#134E4A", "#0F172A", "#F59E0B"),
        ("hotel-thamel-2.png", "properties", "Courtyard Lounge & Rooftop Terrace", "#0F172A", "#1E3A8A", "#34D399"),
        ("hotel-pokhara-1.png", "properties", "Fewa Lakeside Resort & Spa", "#0C4A6E", "#065F46", "#38BDF8"),
        ("hotel-pokhara-2.png", "properties", "Lakefront Dining & Infinity Deck", "#065F46", "#0F172A", "#FBBF24"),
        ("hotel-chitwan-1.png", "properties", "Sauraha Riverside Eco Hotel", "#14532D", "#1E293B", "#4ADE80"),
        ("house-budhanilkantha.png", "properties", "Modern 2.5 Storey Residence", "#1E293B", "#0D7A5F", "#34D399"),
        ("villa-bhaisepati.png", "properties", "Luxury Garden Villa", "#0F172A", "#065F46", "#FBBF24"),
        ("flat-baneshwor.png", "properties", "Modern 2BHK Flat in New Baneshwor", "#1E293B", "#0F766E", "#38BDF8"),
        ("flat-patan.png", "properties", "Sunny 3BHK Flat in Patan Dhoka", "#0F172A", "#047857", "#FBBF24"),
        ("land-hattigauda.png", "properties", "Prime Residential Land Plot", "#064E3B", "#1E293B", "#34D399"),
        ("land-chitwan.png", "properties", "Commercial Highway Land", "#14532D", "#0F172A", "#FBBF24"),
        ("apartment-jhamsikhel.png", "properties", "Skyline 3BHK Luxury Apartment", "#1E293B", "#0F766E", "#38BDF8"),
        ("commercial-durbarmarg.png", "properties", "Durbar Marg Commercial Floor", "#0F172A", "#334155", "#34D399"),
        ("office-lazimpat.png", "properties", "Lazimpat Executive Office Suite", "#0F172A", "#1E293B", "#38BDF8"),
        ("shop-newroad.png", "properties", "New Road Prime Retail Shop", "#1E293B", "#065F46", "#F59E0B"),
        ("loc-kathmandu.png", "locations", "Kathmandu Valley", "#0F172A", "#0D7A5F", "#34D399"),
        ("loc-pokhara.png", "locations", "Pokhara Lakeside", "#0C4A6E", "#0D7A5F", "#38BDF8"),
        ("loc-lalitpur.png", "locations", "Lalitpur (Patan)", "#1E293B", "#065F46", "#FBBF24"),
        ("loc-chitwan.png", "locations", "Chitwan & Sauraha", "#14532D", "#0F172A", "#4ADE80"),
        ("agent-aarav.png", "agents", "Aarav Shrestha", "#0F172A", "#0D7A5F", "#34D399"),
        ("agent-priya.png", "agents", "Priya Gurung", "#064E3B", "#1E293B", "#38BDF8"),
        ("agent-bikash.png", "agents", "Bikash Adhikari", "#1E293B", "#065F46", "#FBBF24"),
    ]

    assets: dict[str, dict[str, str]] = {}
    for fname, folder, alt_text, bg1, bg2, accent in specs:
        assets[fname] = await _ensure_cloudinary_asset(
            db,
            file_name=fname,
            folder=folder,
            alt_text=alt_text,
            bg1=bg1,
            bg2=bg2,
            accent=accent,
            uploaded_by=uploaded_by,
        )
    return assets


def _needs_cloud_migration(url: str | None) -> bool:
    return not url or url.startswith("/uploads/")


async def seed_demo() -> None:
    """Populate realistic demo properties (Flat, House, Villa, Hotel, Land, etc.) using Cloudinary URLs."""
    session_factory = get_session_factory()

    async with session_factory() as db:
        roles = await seed_roles_and_permissions(db)
        settings_row = await seed_default_site_settings(db)
        admin_user = await seed_admin(db, roles)
        await db.flush()

        actor_id = admin_user.id if admin_user else None
        images = await ensure_demo_cloudinary_images(db, uploaded_by=actor_id)

        # Update site settings with rich contact, social, and footer details
        settings_row.website_name = "JaggaJamin Nepal"
        settings_row.tagline = "Trusted Real Estate, Hotels & Land Marketplace in Nepal"
        settings_row.contact_email = "info@jaggajaminnepal.com"
        settings_row.phone = "+977-01-5550100"
        settings_row.whatsapp = "+977-9851000100"
        settings_row.address = "Durbar Marg, Kathmandu 44600, Nepal"
        settings_row.social_links = {
            "facebook": "https://facebook.com",
            "instagram": "https://instagram.com",
            "youtube": "https://youtube.com",
            "linkedin": "https://linkedin.com",
        }
        settings_row.footer_content = {
            "about_text": "JaggaJamin Nepal connects buyers, investors, and hospitality operators with verified homes, flats, villas, boutique hotels, land plots, and commercial spaces across Nepal.",
            "copyright": "© 2026 JaggaJamin Nepal. All rights reserved.",
        }

        # Demo customer user
        demo_customer = (
            await db.execute(
                select(User)
                .options(selectinload(User.roles))
                .where(User.email == "demo@jaggajaminnepal.com")
            )
        ).scalar_one_or_none()
        if demo_customer is None:
            demo_customer = User(
                full_name="Sita Gurung",
                email="demo@jaggajaminnepal.com",
                phone="+977-9841000111",
                hashed_password=hash_password("DemoUser123!"),
                is_active=True,
                is_verified=True,
                roles=[roles[UserRole.CUSTOMER.value]],
            )
            db.add(demo_customer)
            await db.flush()

        # Categories
        cat_specs = [
            ("Flats & Floors", "flats", "Modern 2BHK and 3BHK residential flats across Kathmandu Valley", images["flat-baneshwor.png"]["url"], 1),
            ("Residential Houses", "residential-houses", "Modern family homes and bungalows", images["house-budhanilkantha.png"]["url"], 2),
            ("Villas", "villas", "Private gated villas with landscaped gardens", images["villa-bhaisepati.png"]["url"], 3),
            ("Hotels & Resorts", "hotels-resorts", "Boutique hotels, eco lodges, and lakeside resorts", images["hotel-thamel-1.png"]["url"], 4),
            ("Land & Plots", "land-plots", "Residential and commercial land parcels", images["land-hattigauda.png"]["url"], 5),
            ("Luxury Apartments", "luxury-apartments", "Serviced apartments and skyline suites", images["apartment-jhamsikhel.png"]["url"], 6),
            ("Commercial Spaces", "commercial-spaces", "Prime office floors, retail shops, and business hubs", images["commercial-durbarmarg.png"]["url"], 7),
        ]
        categories: dict[str, Category] = {}
        for name, slug, desc, img_url, order in cat_specs:
            cat = (await db.execute(select(Category).where(Category.slug == slug))).scalar_one_or_none()
            if cat is None:
                cat = Category(
                    name=name,
                    slug=slug,
                    description=desc,
                    image=img_url,
                    is_active=True,
                    sort_order=order,
                )
                db.add(cat)
                await db.flush()
            elif _needs_cloud_migration(cat.image):
                cat.image = img_url
            categories[slug] = cat

        # Locations (Hierarchical + Popular)
        async def get_or_create_location(
            name: str,
            slug: str,
            loc_type: LocationType,
            *,
            parent_id=None,
            image: str | None = None,
            is_popular: bool = False,
            sort_order: int = 0,
        ) -> Location:
            loc = (await db.execute(select(Location).where(Location.slug == slug))).scalar_one_or_none()
            if loc is None:
                loc = Location(
                    name=name,
                    slug=slug,
                    location_type=loc_type.value,
                    parent_id=parent_id,
                    image=image,
                    is_active=True,
                    is_popular=is_popular,
                    sort_order=sort_order,
                )
                db.add(loc)
                await db.flush()
            elif image and _needs_cloud_migration(loc.image):
                loc.image = image
            return loc

        bagmati = await get_or_create_location(
            "Bagmati Province", "bagmati-province", LocationType.PROVINCE, sort_order=1
        )
        gandaki = await get_or_create_location(
            "Gandaki Province", "gandaki-province", LocationType.PROVINCE, sort_order=2
        )
        kathmandu = await get_or_create_location(
            "Kathmandu",
            "kathmandu",
            LocationType.DISTRICT,
            parent_id=bagmati.id,
            image=images["loc-kathmandu.png"]["url"],
            is_popular=True,
            sort_order=1,
        )
        pokhara = await get_or_create_location(
            "Pokhara",
            "pokhara",
            LocationType.MUNICIPALITY,
            parent_id=gandaki.id,
            image=images["loc-pokhara.png"]["url"],
            is_popular=True,
            sort_order=2,
        )
        lalitpur = await get_or_create_location(
            "Lalitpur",
            "lalitpur",
            LocationType.DISTRICT,
            parent_id=bagmati.id,
            image=images["loc-lalitpur.png"]["url"],
            is_popular=True,
            sort_order=3,
        )
        chitwan = await get_or_create_location(
            "Chitwan",
            "chitwan",
            LocationType.DISTRICT,
            parent_id=bagmati.id,
            image=images["loc-chitwan.png"]["url"],
            is_popular=True,
            sort_order=4,
        )

        # Agents
        agent_specs = [
            {
                "name": "Aarav Shrestha",
                "slug": "aarav-shrestha",
                "profile_image": images["agent-aarav.png"]["url"],
                "phone": "+977-9851100201",
                "email": "aarav@jaggajaminnepal.com",
                "designation": "Senior Hospitality & Luxury Advisor",
                "bio": "Specializes in boutique hotels, heritage commercial buildings, and luxury homes across Kathmandu Valley.",
                "is_featured": True,
            },
            {
                "name": "Priya Gurung",
                "slug": "priya-gurung",
                "profile_image": images["agent-priya.png"]["url"],
                "phone": "+977-9856000302",
                "email": "priya@jaggajaminnepal.com",
                "designation": "Pokhara Resort & Villa Specialist",
                "bio": "Over 9 years advising investors on lakeside resorts, vacation villas, and scenic flats in Gandaki & Lalitpur.",
                "is_featured": True,
            },
            {
                "name": "Bikash Adhikari",
                "slug": "bikash-adhikari",
                "profile_image": images["agent-bikash.png"]["url"],
                "phone": "+977-9845000403",
                "email": "bikash@jaggajaminnepal.com",
                "designation": "Land & Commercial Investment Advisor",
                "bio": "Focused on highway commercial parcels, eco-lodges, and residential developments in Lalitpur and Chitwan.",
                "is_featured": True,
            },
        ]
        agents: dict[str, Agent] = {}
        for spec in agent_specs:
            agent = (await db.execute(select(Agent).where(Agent.slug == spec["slug"]))).scalar_one_or_none()
            if agent is None:
                agent = Agent(**spec, is_active=True, social_links={"linkedin": "https://linkedin.com"})
                db.add(agent)
                await db.flush()
            elif _needs_cloud_migration(agent.profile_image):
                agent.profile_image = spec["profile_image"]
            agents[spec["slug"]] = agent

        # Properties (Flat + House + Villa + Hotel + Land + Apartment + Commercial + Office + Shop)
        now = datetime.now(timezone.utc)
        property_specs = [
            {
                "title": "Modern 2BHK Furnished Flat in New Baneshwor",
                "slug": "modern-2bhk-furnished-flat-new-baneshwor",
                "description": (
                    "Bright 2-bedroom residential flat on the 2nd floor in New Baneshwor, Kathmandu. "
                    "Includes modular kitchen, attached balcony, solar hot water, 24-hour water supply, and dedicated bike/car parking."
                ),
                "property_type": PropertyType.FLAT.value,
                "listing_type": ListingType.FOR_RENT.value,
                "price": Decimal("42000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan",
                "area_name": "New Baneshwor",
                "address": "Shankhamul Marg, New Baneshwor, Kathmandu",
                "bedrooms": 2,
                "bathrooms": 2,
                "kitchens": 1,
                "parking_spaces": 1,
                "built_area": Decimal("1150.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.LIKE_NEW.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.SOUTH.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["flats"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["priya-gurung"].id,
                "gallery": [
                    (images["flat-baneshwor.png"], "Modern 2BHK flat in New Baneshwor", True),
                ],
            },
            {
                "title": "Sunny 3BHK Floor Flat in Patan Dhoka",
                "slug": "sunny-3bhk-floor-flat-patan-dhoka",
                "description": (
                    "Spacious 3BHK flat with private terrace access in Patan Dhoka, Lalitpur. "
                    "Walking distance to cafes, international schools, and public transit."
                ),
                "property_type": PropertyType.FLAT.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("16500000.00"),
                "province": "Bagmati Province",
                "district": "Lalitpur",
                "municipality": "Lalitpur Metropolitan",
                "area_name": "Patan Dhoka",
                "address": "Patan Dhoka Road, Lalitpur",
                "bedrooms": 3,
                "bathrooms": 2,
                "kitchens": 1,
                "parking_spaces": 1,
                "built_area": Decimal("1450.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.BRAND_NEW.value,
                "furnishing_status": FurnishingStatus.SEMI_FURNISHED.value,
                "facing_direction": FacingDirection.EAST.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["flats"].id,
                "location_id": lalitpur.id,
                "agent_id": agents["priya-gurung"].id,
                "gallery": [
                    (images["flat-patan.png"], "Sunny 3BHK flat in Patan Dhoka", True),
                ],
            },
            {
                "title": "Modern 2.5 Storey House in Budhanilkantha",
                "slug": "modern-2-5-storey-house-budhanilkantha",
                "description": (
                    "Sunlit contemporary family home on 8 Aana land in peaceful Hattigauda, Budhanilkantha. "
                    "Features modular kitchen, wooden parquet flooring, landscaped lawn, and 20 ft pitched road access."
                ),
                "property_type": PropertyType.HOUSE.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("42500000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Budhanilkantha",
                "area_name": "Hattigauda",
                "address": "Hattigauda Chowk, Budhanilkantha",
                "bedrooms": 5,
                "bathrooms": 5,
                "kitchens": 2,
                "parking_spaces": 3,
                "land_area": Decimal("8.00"),
                "land_area_unit": AreaUnit.AANA.value,
                "built_area": Decimal("3200.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.BRAND_NEW.value,
                "furnishing_status": FurnishingStatus.SEMI_FURNISHED.value,
                "facing_direction": FacingDirection.SOUTH_EAST.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["residential-houses"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["aarav-shrestha"].id,
                "gallery": [
                    (images["house-budhanilkantha.png"], "Modern Budhanilkantha residence", True),
                ],
            },
            {
                "title": "Luxury Garden Villa in Bhaisepati",
                "slug": "luxury-garden-villa-bhaisepati",
                "description": (
                    "Elegant gated villa in Bhaisepati residential enclave with private courtyard garden, double-height living room, "
                    "home office, and serene valley views."
                ),
                "property_type": PropertyType.VILLA.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("68000000.00"),
                "province": "Bagmati Province",
                "district": "Lalitpur",
                "municipality": "Lalitpur Metropolitan",
                "area_name": "Bhaisepati",
                "address": "Awas Kshetra, Bhaisepati, Lalitpur",
                "bedrooms": 6,
                "bathrooms": 6,
                "kitchens": 2,
                "parking_spaces": 4,
                "land_area": Decimal("12.00"),
                "land_area_unit": AreaUnit.AANA.value,
                "built_area": Decimal("4400.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.LIKE_NEW.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.EAST.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["villas"].id,
                "location_id": lalitpur.id,
                "agent_id": agents["aarav-shrestha"].id,
                "gallery": [
                    (images["villa-bhaisepati.png"], "Luxury Garden Villa in Bhaisepati", True),
                ],
            },
            {
                "title": "Himalayan Heritage Boutique Hotel in Thamel",
                "slug": "himalayan-heritage-boutique-hotel-thamel",
                "description": (
                    "Turnkey 24-suite boutique hotel in the heart of Thamel, Kathmandu. Features a carved Newari brick facade, "
                    "rooftop mountain-view restaurant, lobby cafe, elevator, backup generator, and strong year-round tourist occupancy."
                ),
                "property_type": PropertyType.HOTEL.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("185000000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan",
                "area_name": "Thamel",
                "address": "JP Road, Thamel, Kathmandu",
                "bedrooms": 24,
                "bathrooms": 26,
                "kitchens": 2,
                "parking_spaces": 8,
                "land_area": Decimal("1.50"),
                "land_area_unit": AreaUnit.ROPANI.value,
                "built_area": Decimal("18500.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.LIKE_NEW.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.EAST.value,
                "ownership_type": OwnershipType.COMPANY.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["hotels-resorts"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["aarav-shrestha"].id,
                "gallery": [
                    (images["hotel-thamel-1.png"], "Himalayan Heritage Boutique Hotel exterior", True),
                    (images["hotel-thamel-2.png"], "Rooftop terrace and lounge", False),
                ],
            },
            {
                "title": "Fewa Lakeside Resort & Spa in Pokhara",
                "slug": "fewa-lakeside-resort-spa-pokhara",
                "description": (
                    "Premium 32-room lakeside resort just 2 minutes from Fewa Lake with Annapurna range views. "
                    "Includes infinity pool deck, spa wellness wing, conference hall, manicured gardens, and full hospitality license."
                ),
                "property_type": PropertyType.HOTEL.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("240000000.00"),
                "province": "Gandaki Province",
                "district": "Kaski",
                "municipality": "Pokhara",
                "area_name": "Lakeside",
                "address": "Street No. 14, Lakeside, Pokhara",
                "bedrooms": 32,
                "bathrooms": 34,
                "kitchens": 2,
                "parking_spaces": 18,
                "land_area": Decimal("2.50"),
                "land_area_unit": AreaUnit.ROPANI.value,
                "built_area": Decimal("26000.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.BRAND_NEW.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.NORTH.value,
                "ownership_type": OwnershipType.COMPANY.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["hotels-resorts"].id,
                "location_id": pokhara.id,
                "agent_id": agents["priya-gurung"].id,
                "gallery": [
                    (images["hotel-pokhara-1.png"], "Fewa Lakeside Resort facade", True),
                    (images["hotel-pokhara-2.png"], "Lakefront dining deck", False),
                ],
            },
            {
                "title": "Sauraha Riverside Eco Hotel for Lease",
                "slug": "sauraha-riverside-eco-hotel-lease",
                "description": (
                    "Operational 18-room eco-friendly jungle hotel near Rapti River in Sauraha, Chitwan. "
                    "Available on long-term lease for hospitality operators with dining pavilion and safari tour desk."
                ),
                "property_type": PropertyType.HOTEL.value,
                "listing_type": ListingType.FOR_LEASE.value,
                "price": Decimal("450000.00"),
                "province": "Bagmati Province",
                "district": "Chitwan",
                "municipality": "Ratnanagar",
                "area_name": "Sauraha",
                "address": "Rapti Riverside Road, Sauraha, Chitwan",
                "bedrooms": 18,
                "bathrooms": 18,
                "kitchens": 1,
                "parking_spaces": 10,
                "land_area": Decimal("12.00"),
                "land_area_unit": AreaUnit.KATTHA.value,
                "property_condition": PropertyCondition.GOOD.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.SOUTH.value,
                "ownership_type": OwnershipType.LEASEHOLD.value,
                "is_featured": False,
                "is_verified": True,
                "category_id": categories["hotels-resorts"].id,
                "location_id": chitwan.id,
                "agent_id": agents["bikash-adhikari"].id,
                "gallery": [
                    (images["hotel-chitwan-1.png"], "Sauraha Riverside Eco Hotel", True),
                ],
            },
            {
                "title": "Prime Residential Plot in Hattigauda",
                "slug": "prime-residential-plot-hattigauda",
                "description": (
                    "Square-shaped 6 Aana residential land plot ready for immediate construction with 20 ft blacktopped road, "
                    "clean Lalpurja title, and reliable water and electricity lines."
                ),
                "property_type": PropertyType.LAND.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("24000000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Budhanilkantha",
                "area_name": "Hattigauda",
                "address": "Near Golfutar Height, Kathmandu",
                "land_area": Decimal("6.00"),
                "land_area_unit": AreaUnit.AANA.value,
                "facing_direction": FacingDirection.SOUTH.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["land-plots"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["bikash-adhikari"].id,
                "gallery": [
                    (images["land-hattigauda.png"], "Prime 6 Aana residential land plot", True),
                ],
            },
            {
                "title": "Commercial Highway Land in Bharatpur",
                "slug": "commercial-highway-land-bharatpur",
                "description": (
                    "High-visibility 10 Kattha commercial land parcel fronting East-West Highway in Bharatpur. "
                    "Ideal for showroom, hotel development, healthcare facility, or warehouse."
                ),
                "property_type": PropertyType.LAND.value,
                "listing_type": ListingType.FOR_SALE.value,
                "price": Decimal("36000000.00"),
                "province": "Bagmati Province",
                "district": "Chitwan",
                "municipality": "Bharatpur",
                "area_name": "Hakim Chowk",
                "address": "Mahendra Highway, Bharatpur, Chitwan",
                "land_area": Decimal("10.00"),
                "land_area_unit": AreaUnit.KATTHA.value,
                "facing_direction": FacingDirection.NORTH.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": False,
                "is_verified": True,
                "category_id": categories["land-plots"].id,
                "location_id": chitwan.id,
                "agent_id": agents["bikash-adhikari"].id,
                "gallery": [
                    (images["land-chitwan.png"], "Commercial highway land in Bharatpur", True),
                ],
            },
            {
                "title": "Skyline 3BHK Luxury Apartment in Jhamsikhel",
                "slug": "skyline-3bhk-luxury-apartment-jhamsikhel",
                "description": (
                    "Fully furnished 3-bedroom apartment on the 7th floor in Jhamsikhel featuring wraparound balcony, "
                    "24/7 security, fitness center, underground parking, and power backup."
                ),
                "property_type": PropertyType.APARTMENT.value,
                "listing_type": ListingType.FOR_RENT.value,
                "price": Decimal("125000.00"),
                "province": "Bagmati Province",
                "district": "Lalitpur",
                "municipality": "Lalitpur Metropolitan",
                "area_name": "Jhamsikhel",
                "address": "Jhamsikhel Main Road, Lalitpur",
                "bedrooms": 3,
                "bathrooms": 3,
                "kitchens": 1,
                "parking_spaces": 1,
                "built_area": Decimal("1850.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.LIKE_NEW.value,
                "furnishing_status": FurnishingStatus.FULLY_FURNISHED.value,
                "facing_direction": FacingDirection.WEST.value,
                "ownership_type": OwnershipType.FREEHOLD.value,
                "is_featured": True,
                "is_verified": True,
                "category_id": categories["luxury-apartments"].id,
                "location_id": lalitpur.id,
                "agent_id": agents["priya-gurung"].id,
                "gallery": [
                    (images["apartment-jhamsikhel.png"], "Skyline 3BHK Luxury Apartment", True),
                ],
            },
            {
                "title": "Durbar Marg Prime Commercial Floor for Rent",
                "slug": "durbar-marg-prime-commercial-floor-rent",
                "description": (
                    "3,400 sq. ft. open-plan corporate office or flagship retail floor in Durbar Marg with dual elevators, "
                    "central HVAC, glass facade, and dedicated basement parking."
                ),
                "property_type": PropertyType.COMMERCIAL.value,
                "listing_type": ListingType.FOR_RENT.value,
                "price": Decimal("350000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan",
                "area_name": "Durbar Marg",
                "address": "Durbar Marg, Kathmandu",
                "bathrooms": 4,
                "parking_spaces": 5,
                "built_area": Decimal("3400.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.BRAND_NEW.value,
                "furnishing_status": FurnishingStatus.UNFURNISHED.value,
                "facing_direction": FacingDirection.EAST.value,
                "ownership_type": OwnershipType.COMPANY.value,
                "is_featured": False,
                "is_verified": True,
                "category_id": categories["commercial-spaces"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["aarav-shrestha"].id,
                "gallery": [
                    (images["commercial-durbarmarg.png"], "Durbar Marg commercial floor", True),
                ],
            },
            {
                "title": "Lazimpat Executive Office Suite for Rent",
                "slug": "lazimpat-executive-office-suite-rent",
                "description": (
                    "Ready-to-move 1,600 sq. ft. corporate office suite in Lazimpat with glass meeting room, "
                    "high-speed fiber cabling, reception desk, and basement parking."
                ),
                "property_type": PropertyType.OFFICE.value,
                "listing_type": ListingType.FOR_RENT.value,
                "price": Decimal("145000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan",
                "area_name": "Lazimpat",
                "address": "Lazimpat Main Road, Kathmandu",
                "bathrooms": 2,
                "parking_spaces": 3,
                "built_area": Decimal("1600.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.LIKE_NEW.value,
                "furnishing_status": FurnishingStatus.SEMI_FURNISHED.value,
                "facing_direction": FacingDirection.WEST.value,
                "ownership_type": OwnershipType.COMPANY.value,
                "is_featured": False,
                "is_verified": True,
                "category_id": categories["commercial-spaces"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["aarav-shrestha"].id,
                "gallery": [
                    (images["office-lazimpat.png"], "Lazimpat Executive Office Suite", True),
                ],
            },
            {
                "title": "New Road Prime Retail Shop Space",
                "slug": "new-road-prime-retail-shop-space",
                "description": (
                    "Ground-floor high-footfall retail shop space in New Road, Kathmandu. Ideal for flagship electronics, "
                    "jewelry showroom, or boutique brand outlet."
                ),
                "property_type": PropertyType.SHOP.value,
                "listing_type": ListingType.FOR_LEASE.value,
                "price": Decimal("180000.00"),
                "province": "Bagmati Province",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan",
                "area_name": "New Road",
                "address": "Bishal Bazar Marg, New Road, Kathmandu",
                "bathrooms": 1,
                "built_area": Decimal("750.00"),
                "built_area_unit": AreaUnit.SQ_FT.value,
                "property_condition": PropertyCondition.GOOD.value,
                "furnishing_status": FurnishingStatus.UNFURNISHED.value,
                "facing_direction": FacingDirection.SOUTH.value,
                "ownership_type": OwnershipType.LEASEHOLD.value,
                "is_featured": False,
                "is_verified": True,
                "category_id": categories["commercial-spaces"].id,
                "location_id": kathmandu.id,
                "agent_id": agents["bikash-adhikari"].id,
                "gallery": [
                    (images["shop-newroad.png"], "New Road retail shop", True),
                ],
            },
        ]

        seeded_properties: list[Property] = []
        for spec in property_specs:
            prop = (
                await db.execute(
                    select(Property)
                    .options(selectinload(Property.images))
                    .where(Property.slug == spec["slug"])
                )
            ).scalar_one_or_none()
            gallery = spec.pop("gallery")
            if prop is None:
                prop = Property(
                    **spec,
                    currency="NPR",
                    status=PropertyStatus.PUBLISHED.value,
                    published_at=now,
                    created_by=actor_id,
                )
                for idx, (asset, alt_text, is_primary) in enumerate(gallery):
                    prop.images.append(
                        PropertyImage(
                            image_url=asset["url"],
                            public_id=asset["public_id"],
                            alt_text=alt_text,
                            is_primary=is_primary,
                            sort_order=idx,
                        )
                    )
                db.add(prop)
                await db.flush()
            else:
                # Migrate any legacy /uploads/demo/... property images to Cloudinary URL + public_id
                if not prop.images or all(_needs_cloud_migration(img.image_url) or not img.public_id for img in prop.images):
                    prop.images.clear()
                    await db.flush()
                    for idx, (asset, alt_text, is_primary) in enumerate(gallery):
                        prop.images.append(
                            PropertyImage(
                                image_url=asset["url"],
                                public_id=asset["public_id"],
                                alt_text=alt_text,
                                is_primary=is_primary,
                                sort_order=idx,
                            )
                        )
                    await db.flush()
            seeded_properties.append(prop)

        # Favorite first property for demo customer
        if seeded_properties:
            first_prop = seeded_properties[0]
            existing_fav = (
                await db.execute(
                    select(Favorite).where(
                        Favorite.user_id == demo_customer.id,
                        Favorite.property_id == first_prop.id,
                    )
                )
            ).scalar_one_or_none()
            if existing_fav is None:
                db.add(Favorite(user_id=demo_customer.id, property_id=first_prop.id))

            existing_inq = (
                await db.execute(
                    select(Inquiry).where(Inquiry.user_id == demo_customer.id)
                )
            ).scalar_one_or_none()
            if existing_inq is None:
                db.add(
                    Inquiry(
                        property_id=first_prop.id,
                        user_id=demo_customer.id,
                        assigned_agent_id=first_prop.agent_id,
                        customer_name=demo_customer.full_name,
                        email=demo_customer.email,
                        phone=demo_customer.phone or "+977-9841000111",
                        message="I would like to schedule a walkthrough of this property next week.",
                        inquiry_type=InquiryType.SCHEDULE_VISIT.value,
                        status=InquiryStatus.NEW.value,
                    )
                )

        # Banners
        banner_specs = [
            {
                "title": "Find Verified Flats, Houses, Villas & Land Across Nepal",
                "subtitle": "Explore luxury villas, modern flats, family homes, boutique hotels, and prime land parcels curated by trusted local experts.",
                "desktop_image": images["banner-hero-1.png"]["url"],
                "mobile_image": images["banner-hero-1.png"]["url"],
                "button_text": "Explore Properties",
                "button_link": "/properties",
                "sort_order": 1,
            },
            {
                "title": "Invest in Prime Hospitality & Land Assets",
                "subtitle": "Handpicked properties in Kathmandu, Pokhara, Lalitpur, and Chitwan with transparent NPR pricing.",
                "desktop_image": images["banner-hero-2.png"]["url"],
                "mobile_image": images["banner-hero-2.png"]["url"],
                "button_text": "Explore Hotels & Resorts",
                "button_link": "/properties?property_type=Hotel",
                "sort_order": 2,
            },
        ]
        existing_banners = (await db.execute(select(Banner))).scalars().all()
        if not existing_banners:
            for b in banner_specs:
                db.add(Banner(**b, is_active=True))
        else:
            for idx, banner in enumerate(existing_banners):
                fallback = banner_specs[idx % len(banner_specs)]
                if _needs_cloud_migration(banner.desktop_image):
                    banner.desktop_image = fallback["desktop_image"]
                if _needs_cloud_migration(banner.mobile_image):
                    banner.mobile_image = fallback["mobile_image"]

        # Menus (Header & Footer)
        header_menu = (
            await db.execute(select(Menu).where(Menu.slug == "main-header-menu"))
        ).scalar_one_or_none()
        if header_menu is None:
            header_menu = Menu(
                name="Main Header Menu",
                slug="main-header-menu",
                location=MenuLocation.HEADER.value,
                is_active=True,
                items=[
                    MenuItem(label="Home", url="/", sort_order=0, is_visible=True),
                    MenuItem(label="Properties", url="/properties", sort_order=1, is_visible=True),
                    MenuItem(label="Buy", url="/properties?listing_type=For+Sale", sort_order=2, is_visible=True),
                    MenuItem(label="Rent", url="/properties?listing_type=For+Rent", sort_order=3, is_visible=True),
                    MenuItem(label="Land", url="/properties?property_type=Land", sort_order=4, is_visible=True),
                    MenuItem(label="Hotels", url="/properties?property_type=Hotel", sort_order=5, is_visible=True),
                    MenuItem(label="Agents", url="/agents", sort_order=6, is_visible=True),
                    MenuItem(label="About Us", url="/about", sort_order=7, is_visible=True),
                    MenuItem(label="Contact Us", url="/contact", sort_order=8, is_visible=True),
                ],
            )
            db.add(header_menu)

        footer_menu = (
            await db.execute(select(Menu).where(Menu.slug == "footer-quick-links"))
        ).scalar_one_or_none()
        if footer_menu is None:
            footer_menu = Menu(
                name="Footer Quick Links",
                slug="footer-quick-links",
                location=MenuLocation.FOOTER.value,
                is_active=True,
                items=[
                    MenuItem(label="Home", url="/", sort_order=0, is_visible=True),
                    MenuItem(label="All Properties", url="/properties", sort_order=1, is_visible=True),
                    MenuItem(label="Flats", url="/properties?property_type=Flat", sort_order=2, is_visible=True),
                    MenuItem(label="Houses", url="/properties?property_type=House", sort_order=3, is_visible=True),
                    MenuItem(label="Villas", url="/properties?property_type=Villa", sort_order=4, is_visible=True),
                    MenuItem(label="Hotels & Resorts", url="/properties?property_type=Hotel", sort_order=5, is_visible=True),
                    MenuItem(label="Land & Plots", url="/properties?property_type=Land", sort_order=6, is_visible=True),
                    MenuItem(label="Our Agents", url="/agents", sort_order=7, is_visible=True),
                    MenuItem(label="About Us", url="/about", sort_order=8, is_visible=True),
                    MenuItem(label="Contact Us", url="/contact", sort_order=9, is_visible=True),
                ],
            )
            db.add(footer_menu)

        # Homepage Sections
        section_specs = [
            {
                "section_key": "hero",
                "title": "Hero Banner",
                "section_type": HomepageSectionType.HERO_BANNER.value,
                "content_json": {"show_overlay": True, "autoplay_seconds": 6, "max_slides": 5},
                "sort_order": 1,
            },
            {
                "section_key": "advanced_search",
                "title": "Search Verified Properties",
                "section_type": HomepageSectionType.SEARCH_PROPERTIES.value,
                "content_json": {
                    "heading": "Find Your Ideal Flat, House, Villa, Hotel, or Land",
                    "subheading": "Search across Nepal by location, property type, budget, and bedrooms.",
                    "placeholder": "Search Baneshwor, Bhaisepati, Pokhara, Flat, Villa...",
                    "show_property_type": True,
                    "show_listing_type": True,
                    "show_location": True,
                    "show_price_range": True,
                },
                "sort_order": 2,
            },
            {
                "section_key": "featured_properties",
                "title": "Featured Properties & Hotels",
                "section_type": HomepageSectionType.FEATURED_PROPERTIES.value,
                "content_json": {
                    "subtitle": "Handpicked flats, luxury villas, modern houses, boutique hotels, and prime land.",
                    "limit": 8,
                    "view_all_label": "View Featured",
                    "view_all_link": "/properties?is_featured=true",
                },
                "sort_order": 3,
            },
            {
                "section_key": "popular_locations",
                "title": "Popular Locations in Nepal",
                "section_type": HomepageSectionType.POPULAR_LOCATIONS.value,
                "content_json": {
                    "subtitle": "Explore high-demand residential, commercial, and hospitality destinations.",
                    "limit": 8,
                },
                "sort_order": 4,
            },
            {
                "section_key": "latest_properties",
                "title": "Latest Published Listings",
                "section_type": HomepageSectionType.LATEST_PROPERTIES.value,
                "content_json": {
                    "subtitle": "Freshly added flats, houses, villas, resorts, land plots, and offices.",
                    "limit": 8,
                    "view_all_label": "Explore All Listings",
                    "view_all_link": "/properties?sort_by=newest",
                },
                "sort_order": 5,
            },
            {
                "section_key": "hotel_promo",
                "title": "Hospitality Portfolio",
                "section_type": HomepageSectionType.PROMOTIONAL_SECTION.value,
                "content_json": {
                    "heading": "Explore Verified Hotels & Lakeside Resorts in Nepal",
                    "description": "From turnkey heritage boutique hotels in Thamel to scenic resort estates in Pokhara and eco-lodges in Sauraha, discover vetted hospitality investments.",
                    "image_url": images["hotel-pokhara-1.png"]["url"],
                    "cta_text": "Browse Demo Hotels",
                    "cta_link": "/properties?property_type=Hotel",
                },
                "sort_order": 6,
            },
            {
                "section_key": "featured_agents",
                "title": "Featured Property Advisors",
                "section_type": HomepageSectionType.FEATURED_AGENTS.value,
                "content_json": {
                    "subtitle": "Work directly with experienced local real estate specialists.",
                    "limit": 6,
                },
                "sort_order": 7,
            },
            {
                "section_key": "testimonials",
                "title": "Trusted by Buyers & Investors",
                "section_type": HomepageSectionType.TESTIMONIALS.value,
                "content_json": {
                    "subtitle": "Real stories from families and hospitality investors across Nepal.",
                    "items": [
                        {
                            "name": "Ramesh Basnet",
                            "role": "Boutique Hotel Investor, Kathmandu",
                            "quote": "JaggaJamin Nepal helped us inspect three verified properties in Thamel and close our acquisition smoothly.",
                            "rating": 5,
                        },
                        {
                            "name": "Sunita Thapa",
                            "role": "Homeowner, Budhanilkantha",
                            "quote": "Every listing had clear Aana area specs, accurate NPR pricing, and responsive agent support.",
                            "rating": 5,
                        },
                        {
                            "name": "Dipendra Karki",
                            "role": "Resort Operator, Pokhara",
                            "quote": "From initial inquiry to site visit scheduling in Lakeside, the entire process felt transparent and trustworthy.",
                            "rating": 5,
                        },
                    ],
                },
                "sort_order": 8,
            },
        ]
        for sec in section_specs:
            existing_sec = (
                await db.execute(
                    select(HomepageSection).where(
                        HomepageSection.section_key == sec["section_key"]
                    )
                )
            ).scalar_one_or_none()
            if existing_sec is None:
                db.add(HomepageSection(**sec, is_enabled=True))
            elif sec["section_key"] == "hotel_promo":
                cjson = dict(existing_sec.content_json or {})
                if _needs_cloud_migration(cjson.get("image_url")):
                    cjson["image_url"] = images["hotel-pokhara-1.png"]["url"]
                    existing_sec.content_json = cjson

        # Sidebar Items
        existing_sidebar = (await db.execute(select(SidebarItem))).scalars().all()
        if not existing_sidebar:
            db.add_all(
                [
                    SidebarItem(
                        title="Featured Properties",
                        description="Handpicked flats, villas, houses, and hotels across Nepal.",
                        image=images["villa-bhaisepati.png"]["url"],
                        link="/properties?is_featured=true",
                        widget_type=SidebarWidgetType.FEATURED_LISTINGS.value,
                        position=SidebarPosition.RIGHT.value,
                        sort_order=1,
                        is_visible=True,
                    ),
                    SidebarItem(
                        title="Browse by Category",
                        description="Flats, Houses, Villas, Hotels, Land & Commercial.",
                        link="/properties",
                        widget_type=SidebarWidgetType.CATEGORIES.value,
                        position=SidebarPosition.RIGHT.value,
                        sort_order=2,
                        is_visible=True,
                    ),
                    SidebarItem(
                        title="Schedule a Property Visit",
                        description="Connect directly with our verified advisors.",
                        link="/contact",
                        widget_type=SidebarWidgetType.QUICK_INQUIRY.value,
                        position=SidebarPosition.RIGHT.value,
                        sort_order=3,
                        is_visible=True,
                    ),
                ]
            )

        # CMS About Us Page
        about_page = (
            await db.execute(select(Page).where(Page.slug == "about-us"))
        ).scalar_one_or_none()
        if about_page is None:
            db.add(
                Page(
                    title="About JaggaJamin Nepal",
                    slug="about-us",
                    content=(
                        "<p><strong>JaggaJamin Nepal</strong> is a modern, transparent real estate marketplace built for Nepal's residential, commercial, land, and hospitality markets.</p>"
                        "<h2>Why Choose Us</h2>"
                        "<ul>"
                        "<li>Verified property listings including flats, houses, villas, hotels, and land with clear Ropani, Aana, Kattha, and Sq. Ft. measurements.</li>"
                        "<li>Dedicated portfolio of boutique hotels, lakeside resorts, and eco-lodges.</li>"
                        "<li>Direct access to trusted regional advisors in Kathmandu, Pokhara, Lalitpur, and Chitwan.</li>"
                        "</ul>"
                    ),
                    meta_title="About Us | JaggaJamin Nepal",
                    meta_description="Learn about JaggaJamin Nepal's verified real estate and hospitality listings.",
                    status=PageStatus.PUBLISHED.value,
                    published_at=now,
                )
            )

        await db.commit()
        logger.info("Demo seed completed successfully with %d properties.", len(seeded_properties))


async def _run_seed() -> None:
    try:
        await seed_demo()
    finally:
        await dispose_engine()


if __name__ == "__main__":
    setup_logging()
    asyncio.run(_run_seed())
