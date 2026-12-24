import pytest


@pytest.mark.asyncio
async def test_homepage_cms_sections_banners_menus_and_settings(admin_client, client):
    # Create active banner
    banner_res = await admin_client.post(
        "/api/v1/admin/banners",
        json={
            "title": "Find Your Dream Home in Nepal",
            "subtitle": "Verified properties across 77 districts",
            "desktop_image": "https://example.com/banner-desktop.jpg",
            "button_text": "Explore Now",
            "button_link": "/properties",
            "is_active": True,
            "sort_order": 1,
        },
    )
    assert banner_res.status_code == 201

    # Invalid content_json for promotional_section (missing required heading) must fail validation
    invalid_sec = await admin_client.post(
        "/api/v1/admin/homepage/sections",
        json={
            "section_key": "promo_invalid",
            "title": "Promo",
            "section_type": "promotional_section",
            "content_json": {},
        },
    )
    assert invalid_sec.status_code == 422

    # Valid sections
    s1 = await admin_client.post(
        "/api/v1/admin/homepage/sections",
        json={
            "section_key": "featured_homes",
            "title": "Featured Properties",
            "section_type": "featured_properties",
            "content_json": {"limit": 6, "subtitle": "Handpicked listings"},
            "is_enabled": True,
            "sort_order": 2,
        },
    )
    assert s1.status_code == 201
    s2 = await admin_client.post(
        "/api/v1/admin/homepage/sections",
        json={
            "section_key": "hero",
            "title": "Hero Banner",
            "section_type": "hero_banner",
            "content_json": {"autoplay_seconds": 6},
            "is_enabled": True,
            "sort_order": 1,
        },
    )
    assert s2.status_code == 201

    # Reorder sections
    reorder = await admin_client.patch(
        "/api/v1/admin/homepage/sections/reorder",
        json={
            "sections": [
                {"id": s2.json()["id"], "sort_order": 0},
                {"id": s1.json()["id"], "sort_order": 1},
            ]
        },
    )
    assert reorder.status_code == 200
    assert reorder.json()[0]["section_key"] == "hero"

    # Menu + Page + Sidebar + Settings
    menu_res = await admin_client.post(
        "/api/v1/admin/menus",
        json={
            "name": "Main Header Menu",
            "location": "header",
            "items": [
                {"label": "Home", "url": "/", "sort_order": 0},
                {"label": "Properties", "url": "/properties", "sort_order": 1},
                {"label": "Hidden Link", "url": "/hidden", "sort_order": 2, "is_visible": False},
            ],
        },
    )
    assert menu_res.status_code == 201

    page_res = await admin_client.post(
        "/api/v1/admin/pages",
        json={
            "title": "About Us",
            "slug": "about-us",
            "content": "<p>About JaggaJamin Nepal</p>",
            "status": "Published",
        },
    )
    assert page_res.status_code == 201

    settings_res = await admin_client.put(
        "/api/v1/admin/settings",
        json={"website_name": "JaggaJamin Nepal Official", "phone": "+977-01-4444444"},
    )
    assert settings_res.status_code == 200

    # Public homepage endpoint aggregates everything dynamically
    homepage = await client.get("/api/v1/public/homepage")
    assert homepage.status_code == 200
    body = homepage.json()
    assert len(body["banners"]) == 1
    assert len(body["sections"]) == 2
    assert len(body["menus"]) == 1
    assert len(body["menus"][0]["items"]) == 2  # hidden menu item excluded
    assert body["site_settings"]["website_name"] == "JaggaJamin Nepal Official"

    pub_page = await client.get("/api/v1/public/pages/about-us")
    assert pub_page.status_code == 200
    assert pub_page.json()["title"] == "About Us"
