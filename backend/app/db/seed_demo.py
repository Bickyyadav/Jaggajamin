"""Idempotent demo data seeder for JaggaJamin Nepal (hotels, properties, CMS, menus, agents)."""

import asyncio
from datetime import datetime, timezone
from decimal import Decimal
import logging
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.config import get_settings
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
    UserRole,
)
from app.core.logging import setup_logging
from app.core.security import hash_password
from app.db.init_db import seed_admin, seed_default_site_settings, seed_roles_and_permissions
from app.db.session import dispose_engine, get_session_factory
from app.models.agent import Agent
from app.models.banner import Banner
from app.models.category import Category
from app.models.favorite import Favorite
from app.models.homepage_section import HomepageSection
from app.models.inquiry import Inquiry
from app.models.location import Location
from app.models.menu import Menu, MenuItem
from app.models.page import Page
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.site_setting import SiteSetting
from app.models.user import User

logger = logging.getLogger(__name__)


def _svg_card(title: str, subtitle: str, bg1: str, bg2: str, accent: str, kind: str) -> str:
    """Create crisp architectural SVG illustration for demo local uploads."""
    motif = ""
    if kind == "hotel":
        motif = f"""
        <rect x="260" y="180" width="440" height="270" rx="14" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <rect x="300" y="220" width="70" height="55" rx="6" fill="{accent}" opacity="0.85"/>
        <rect x="395" y="220" width="70" height="55" rx="6" fill="rgba(255,255,255,0.3)"/>
        <rect x="490" y="220" width="70" height="55" rx="6" fill="rgba(255,255,255,0.3)"/>
        <rect x="585" y="220" width="70" height="55" rx="6" fill="{accent}" opacity="0.85"/>
        <rect x="300" y="300" width="70" height="55" rx="6" fill="rgba(255,255,255,0.3)"/>
        <rect x="395" y="300" width="70" height="55" rx="6" fill="{accent}" opacity="0.85"/>
        <rect x="490" y="300" width="70" height="55" rx="6" fill="{accent}" opacity="0.85"/>
        <rect x="585" y="300" width="70" height="55" rx="6" fill="rgba(255,255,255,0.3)"/>
        <rect x="435" y="380" width="90" height="70" rx="6" fill="rgba(255,255,255,0.85)"/>
        <path d="M230 180 L480 110 L730 180 Z" fill="rgba(255,255,255,0.2)"/>
        """
    elif kind == "land":
        motif = f"""
        <path d="M0 410 Q240 310 480 370 T960 330 L960 540 L0 540 Z" fill="rgba(16,185,129,0.28)"/>
        <path d="M0 440 Q320 380 620 430 T960 400 L960 540 L0 540 Z" fill="rgba(255,255,255,0.12)"/>
        <polygon points="240,360 480,290 720,350 480,435" fill="{accent}" opacity="0.35" stroke="white" stroke-width="3" stroke-dasharray="10 8"/>
        <circle cx="480" cy="340" r="18" fill="{accent}"/>
        """
    elif kind == "agent":
        motif = f"""
        <circle cx="480" cy="215" r="85" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.45)" stroke-width="3"/>
        <circle cx="480" cy="195" r="34" fill="rgba(255,255,255,0.88)"/>
        <path d="M415 275 C425 238, 535 238, 545 275" fill="rgba(255,255,255,0.88)"/>
        """
    else:
        motif = f"""
        <path d="M260 250 L480 130 L700 250 L700 450 L260 450 Z" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <rect x="315" y="275" width="90" height="75" rx="8" fill="{accent}" opacity="0.85"/>
        <rect x="555" y="275" width="90" height="75" rx="8" fill="rgba(255,255,255,0.32)"/>
        <rect x="440" y="345" width="80" height="105" rx="6" fill="rgba(255,255,255,0.85)"/>
        """

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{bg1}"/>
      <stop offset="100%" stop-color="{bg2}"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <circle cx="820" cy="95" r="140" fill="rgba(255,255,255,0.06)"/>
  <circle cx="130" cy="460" r="180" fill="rgba(255,255,255,0.05)"/>
  {motif}
  <rect x="54" y="42" width="180" height="34" rx="17" fill="rgba(255,255,255,0.16)"/>
  <text x="144" y="64" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#ECFDF5">JAGGAJAMIN NEPAL</text>
  <text x="480" y="485" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#FFFFFF">{title}</text>
  <text x="480" y="514" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="15" fill="#CBD5E1">{subtitle}</text>
</svg>"""


def ensure_demo_images() -> dict[str, str]:
    """Write demo SVG images into uploads/demo/ and return their public /uploads paths."""
    settings = get_settings()
    demo_dir = Path(settings.UPLOAD_DIR) / "demo"
    demo_dir.mkdir(parents=True, exist_ok=True)

    specs: list[tuple[str, str, str, str, str, str, str]] = [
        ("banner-hero-1.svg", "Himalayan Luxury & Heritage Homes", "Verified Properties Across Kathmandu, Pokhara & Chitwan", "#0F172A", "#0D7A5F", "#34D399", "hotel"),
        ("banner-hero-2.svg", "Prime Land & Hospitality Investments", "Boutique Hotels, Resorts & Residential Plots", "#064E3B", "#1E293B", "#FBBF24", "land"),
        ("hotel-thamel-1.svg", "Himalayan Heritage Boutique Hotel", "Thamel, Kathmandu • 24 Suites", "#134E4A", "#0F172A", "#F59E0B", "hotel"),
        ("hotel-thamel-2.svg", "Courtyard Lounge & Rooftop Terrace", "Himalayan Heritage Boutique Hotel", "#0F172A", "#1E3A8A", "#34D399", "hotel"),
        ("hotel-pokhara-1.svg", "Fewa Lakeside Resort & Spa", "Lakeside, Pokhara • Panoramic Mountain View", "#0C4A6E", "#065F46", "#38BDF8", "hotel"),
        ("hotel-pokhara-2.svg", "Lakefront Dining & Infinity Deck", "Fewa Lakeside Resort & Spa", "#065F46", "#0F172A", "#FBBF24", "hotel"),
        ("hotel-chitwan-1.svg", "Sauraha Riverside Eco Hotel", "Sauraha, Chitwan • 18 Eco Suites", "#14532D", "#1E293B", "#4ADE80", "hotel"),
        ("house-budhanilkantha.svg", "Modern 2.5 Storey Residence", "Budhanilkantha, Kathmandu • 8 Aana", "#1E293B", "#0D7A5F", "#34D399", "house"),
        ("villa-bhaisepati.svg", "Luxury Garden Villa", "Bhaisepati, Lalitpur • 12 Aana", "#0F172A", "#065F46", "#FBBF24", "house"),
        ("land-hattigauda.svg", "Prime Residential Land Plot", "Hattigauda, Kathmandu • 6 Aana", "#064E3B", "#1E293B", "#34D399", "land"),
        ("land-chitwan.svg", "Commercial Highway Land", "Bharatpur, Chitwan • 10 Kattha", "#14532D", "#0F172A", "#FBBF24", "land"),
        ("apartment-jhamsikhel.svg", "Skyline 3BHK Luxury Apartment", "Jhamsikhel, Lalitpur • 1,850 Sq. Ft.", "#1E293B", "#0F766E", "#38BDF8", "house"),
        ("commercial-durbarmarg.svg", "Durbar Marg Commercial Floor", "Durbar Marg, Kathmandu • 3,400 Sq. Ft.", "#0F172A", "#334155", "#34D399", "hotel"),
        ("loc-kathmandu.svg", "Kathmandu Valley", "Capital City Homes, Hotels & Commercial", "#0F172A", "#0D7A5F", "#34D399", "house"),
        ("loc-pokhara.svg", "Pokhara Lakeside", "Resorts, Hotels & Scenic Villas", "#0C4A6E", "#0D7A5F", "#38BDF8", "hotel"),
        ("loc-lalitpur.svg", "Lalitpur (Patan)", "Jhamsikhel & Bhaisepati Luxury Living", "#1E293B", "#065F46", "#FBBF24", "house"),
        ("loc-chitwan.svg", "Chitwan & Sauraha", "Eco Resorts & Highway Land Investments", "#14532D", "#0F172A", "#4ADE80", "land"),
        ("agent-aarav.svg", "Aarav Shrestha", "Luxury Homes & Hospitality Advisor", "#0F172A", "#0D7A5F", "#34D399", "agent"),
        ("agent-priya.svg", "Priya Gurung", "Pokhara & Resort Property Specialist", "#064E3B", "#1E293B", "#38BDF8", "agent"),
        ("agent-bikash.svg", "Bikash Adhikari", "Land & Commercial Investment Advisor", "#1E293B", "#065F46", "#FBBF24", "agent"),
    ]

    urls: dict[str, str] = {}
    for fname, title, subtitle, bg1, bg2, accent, kind in specs:
        target = demo_dir / fname
        target.write_text(_svg_card(title, subtitle, bg1, bg2, accent, kind), encoding="utf-8")
        urls[fname] = f"/uploads/demo/{fname}"
    return urls


async def seed_demo() -> None:
    """Populate realistic demo hotels, residential/commercial/land properties, and CMS data."""
    images = ensure_demo_images()
    session_factory = get_session_factory()

    async with session_factory() as db:
        roles = await seed_roles_and_permissions(db)
        settings_row = await seed_default_site_settings(db)
        admin_user = await seed_admin(db, roles)
        await db.flush()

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
            "about_text": "JaggaJamin Nepal connects buyers, investors, and hospitality operators with verified homes, boutique hotels, land plots, and commercial spaces across Nepal.",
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
            ("Hotels & Resorts", "hotels-resorts", "Boutique hotels, eco lodges, and lakeside resorts", images["hotel-thamel-1.svg"], 1),
            ("Residential Houses", "residential-houses", "Modern family homes and bungalows", images["house-budhanilkantha.svg"], 2),
            ("Land & Plots", "land-plots", "Residential and commercial land parcels", images["land-hattigauda.svg"], 3),
            ("Luxury Apartments", "luxury-apartments", "Serviced flats and skyline apartments", images["apartment-jhamsikhel.svg"], 4),
            ("Commercial Spaces", "commercial-spaces", "Prime office floors, retail, and business hubs", images["commercial-durbarmarg.svg"], 5),
            ("Villas", "villas", "Private gated villas with landscaped gardens", images["villa-bhaisepati.svg"], 6),
        ]
        categories: dict[str, Category] = {}
        for name, slug, desc, img, order in cat_specs:
            cat = (await db.execute(select(Category).where(Category.slug == slug))).scalar_one_or_none()
            if cat is None:
                cat = Category(
                    name=name,
                    slug=slug,
                    description=desc,
                    image=img,
                    is_active=True,
                    sort_order=order,
                )
                db.add(cat)
                await db.flush()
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
            image=images["loc-kathmandu.svg"],
            is_popular=True,
            sort_order=1,
        )
        pokhara = await get_or_create_location(
            "Pokhara",
            "pokhara",
            LocationType.MUNICIPALITY,
            parent_id=gandaki.id,
            image=images["loc-pokhara.svg"],
            is_popular=True,
            sort_order=2,
        )
        lalitpur = await get_or_create_location(
            "Lalitpur",
            "lalitpur",
            LocationType.DISTRICT,
            parent_id=bagmati.id,
            image=images["loc-lalitpur.svg"],
            is_popular=True,
            sort_order=3,
        )
        chitwan = await get_or_create_location(
            "Chitwan",
            "chitwan",
            LocationType.DISTRICT,
            parent_id=bagmati.id,
            image=images["loc-chitwan.svg"],
            is_popular=True,
            sort_order=4,
        )

        # Agents
        agent_specs = [
            {
                "name": "Aarav Shrestha",
                "slug": "aarav-shrestha",
                "profile_image": images["agent-aarav.svg"],
                "phone": "+977-9851100201",
                "email": "aarav@jaggajaminnepal.com",
                "designation": "Senior Hospitality & Luxury Advisor",
                "bio": "Specializes in boutique hotels, heritage commercial buildings, and luxury homes across Kathmandu Valley.",
                "is_featured": True,
            },
            {
                "name": "Priya Gurung",
                "slug": "priya-gurung",
                "profile_image": images["agent-priya.svg"],
                "phone": "+977-9856000302",
                "email": "priya@jaggajaminnepal.com",
                "designation": "Pokhara Resort & Villa Specialist",
                "bio": "Over 9 years advising investors on lakeside resorts, vacation villas, and scenic land in Gandaki Province.",
                "is_featured": True,
            },
            {
                "name": "Bikash Adhikari",
                "slug": "bikash-adhikari",
                "profile_image": images["agent-bikash.svg"],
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
            agents[spec["slug"]] = agent

        # Properties (Hotels + Houses + Villas + Land + Apartments + Commercial)
        now = datetime.now(timezone.utc)
        actor_id = admin_user.id if admin_user else None

        property_specs = [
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
                    (images["hotel-thamel-1.svg"], "Himalayan Heritage Boutique Hotel exterior", True),
                    (images["hotel-thamel-2.svg"], "Rooftop terrace and lounge", False),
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
                    (images["hotel-pokhara-1.svg"], "Fewa Lakeside Resort facade", True),
                    (images["hotel-pokhara-2.svg"], "Lakefront dining deck", False),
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
                    (images["hotel-chitwan-1.svg"], "Sauraha Riverside Eco Hotel", True),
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
                    (images["house-budhanilkantha.svg"], "Modern Budhanilkantha residence", True),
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
                    (images["villa-bhaisepati.svg"], "Luxury Garden Villa in Bhaisepati", True),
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
                    (images["land-hattigauda.svg"], "Prime 6 Aana residential land plot", True),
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
                    (images["land-chitwan.svg"], "Commercial highway land in Bharatpur", True),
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
                    (images["apartment-jhamsikhel.svg"], "Skyline 3BHK Luxury Apartment", True),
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
                    (images["commercial-durbarmarg.svg"], "Durbar Marg commercial floor", True),
                ],
            },
        ]

        seeded_properties: list[Property] = []
        for spec in property_specs:
            prop = (
                await db.execute(select(Property).where(Property.slug == spec["slug"]))
            ).scalar_one_or_none()
            if prop is None:
                gallery = spec.pop("gallery")
                prop = Property(
                    **spec,
                    currency="NPR",
                    status=PropertyStatus.PUBLISHED.value,
                    published_at=now,
                    created_by=actor_id,
                )
                for idx, (img_url, alt_text, is_primary) in enumerate(gallery):
                    prop.images.append(
                        PropertyImage(
                            image_url=img_url,
                            alt_text=alt_text,
                            is_primary=is_primary,
                            sort_order=idx,
                        )
                    )
                db.add(prop)
                await db.flush()
            seeded_properties.append(prop)

        # Favorite first hotel for demo customer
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
                        message="I would like to schedule a walkthrough of the Himalayan Heritage Boutique Hotel next week.",
                        inquiry_type=InquiryType.SCHEDULE_VISIT.value,
                        status=InquiryStatus.NEW.value,
                    )
                )

        # Banners
        banner_specs = [
            {
                "title": "Find Verified Homes, Hotels & Land Across Nepal",
                "subtitle": "Explore luxury residences, boutique hotels, lakeside resorts, and prime land parcels curated by trusted local experts.",
                "desktop_image": images["banner-hero-1.svg"],
                "mobile_image": images["banner-hero-1.svg"],
                "button_text": "Explore Hotels & Resorts",
                "button_link": "/properties?property_type=Hotel",
                "sort_order": 1,
            },
            {
                "title": "Invest in Prime Hospitality & Land Assets",
                "subtitle": "Handpicked properties in Kathmandu, Pokhara, Lalitpur, and Chitwan with transparent NPR pricing.",
                "desktop_image": images["banner-hero-2.svg"],
                "mobile_image": images["banner-hero-2.svg"],
                "button_text": "Browse All Properties",
                "button_link": "/properties",
                "sort_order": 2,
            },
        ]
        existing_banners = (await db.execute(select(Banner))).scalars().all()
        if not existing_banners:
            for b in banner_specs:
                db.add(Banner(**b, is_active=True))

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
                    MenuItem(label="Hotels & Resorts", url="/properties?property_type=Hotel", sort_order=2, is_visible=True),
                    MenuItem(label="Land & Plots", url="/properties?property_type=Land", sort_order=3, is_visible=True),
                    MenuItem(label="Our Agents", url="/agents", sort_order=4, is_visible=True),
                    MenuItem(label="About Us", url="/about", sort_order=5, is_visible=True),
                    MenuItem(label="Contact Us", url="/contact", sort_order=6, is_visible=True),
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
                    "heading": "Find Your Ideal Home, Hotel, or Land",
                    "subheading": "Search across Nepal by location, property type, budget, and bedrooms.",
                    "placeholder": "Search Thamel, Pokhara, Budhanilkantha, Hotel...",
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
                    "subtitle": "Handpicked boutique hotels, luxury villas, and prime residential listings.",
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
                    "subtitle": "Freshly added properties, resorts, land plots, and apartments.",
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
                    "image_url": images["hotel-pokhara-1.svg"],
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
                        "<li>Verified property listings with clear Ropani, Aana, Kattha, and Sq. Ft. measurements.</li>"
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
