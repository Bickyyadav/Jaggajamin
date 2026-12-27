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


@pytest.mark.asyncio
async def test_homepage_concurrent_pooled_branch_and_engine_pool_settings(monkeypatch):
    from contextlib import asynccontextmanager
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from sqlalchemy.ext.asyncio import AsyncEngine

    from app.core.config import get_settings
    from app.db import session as db_session_module
    from app.repositories.property_repository import PropertyRepository
    from app.services import homepage_service

    # 1. Verify get_engine() disables pool_pre_ping and sets pool_recycle for PostgreSQL
    captured_kwargs: dict = {}

    def fake_create_async_engine(url, **kwargs):
        captured_kwargs["url"] = url
        captured_kwargs["kwargs"] = kwargs
        return SimpleNamespace(url=url)

    monkeypatch.setattr(db_session_module, "_engine", None)
    monkeypatch.setattr(db_session_module, "_session_factory", None)
    monkeypatch.setattr(db_session_module, "create_async_engine", fake_create_async_engine)
    monkeypatch.setattr(
        db_session_module,
        "get_settings",
        lambda: SimpleNamespace(
            DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/db",
            DB_ECHO=False,
        ),
    )
    db_session_module.get_engine()
    assert captured_kwargs["kwargs"].get("pool_pre_ping") is not True
    assert captured_kwargs["kwargs"].get("pool_recycle") == 240
    monkeypatch.setattr(db_session_module, "_engine", None)
    monkeypatch.setattr(db_session_module, "_session_factory", None)
    get_settings.cache_clear()

    # 2. Verify PropertyRepository._base_query uses LEFT OUTER JOIN for scalar relations
    from sqlalchemy.dialects import postgresql

    compiled_sql = str(PropertyRepository()._base_query().compile(dialect=postgresql.dialect()))
    assert "LEFT OUTER JOIN categories" in compiled_sql
    assert "LEFT OUTER JOIN locations" in compiled_sql
    assert "LEFT OUTER JOIN agents" in compiled_sql

    # 3. Verify concurrent pooled execution branch in get_public_homepage_payload
    fake_pg_engine = SimpleNamespace(dialect=SimpleNamespace(name="postgresql"))
    # Make isinstance(bind, AsyncEngine) True
    monkeypatch.setattr(homepage_service, "AsyncEngine", type(fake_pg_engine))

    opened_sessions: list[object] = []

    class FakeSessionFactory:
        def __init__(self, **kwargs):
            self.kwargs = kwargs

        @asynccontextmanager
        async def __call__(self):
            token = object()
            opened_sessions.append(token)
            yield token

    monkeypatch.setattr(
        homepage_service,
        "create_pooled_session_factory",
        lambda bind: FakeSessionFactory(bind=bind),
    )
    monkeypatch.setattr(homepage_service.property_repo, "get_featured", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.property_repo, "get_latest", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.menu_repo, "list_menus", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.banner_repo, "list_active_scheduled", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.homepage_repo, "list_sections", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.location_repo, "list_filtered", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.category_repo, "list_ordered", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.agent_repo, "list_agents", AsyncMock(return_value=[]))
    monkeypatch.setattr(homepage_service.settings_repo, "get_singleton", AsyncMock(return_value=None))

    primary_db = SimpleNamespace(bind=fake_pg_engine)
    res = await homepage_service.get_public_homepage_payload(primary_db)  # type: ignore[arg-type]
    assert res.banners == []
    assert res.featured_properties == []
    assert res.latest_properties == []
    assert len(opened_sessions) == 5
