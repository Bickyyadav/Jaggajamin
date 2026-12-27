import io
import pytest
from pydantic import ValidationError

from app.core.config import Settings


@pytest.mark.asyncio
async def test_single_admin_enforcement_dashboard_users_and_media_upload(
    admin_client,
    customer_client,
    client,
):
    # Unauthenticated access to admin dashboard fails with 401
    anon_dash = await client.get("/api/v1/admin/dashboard")
    assert anon_dash.status_code == 401

    # Customer cannot access admin endpoints (403)
    cust_dash = await customer_client.get("/api/v1/admin/dashboard")
    assert cust_dash.status_code == 403
    cust_banners = await customer_client.get("/api/v1/admin/banners")
    assert cust_banners.status_code == 403

    # Single admin can access all admin endpoints
    dash = await admin_client.get("/api/v1/admin/dashboard")
    assert dash.status_code == 200
    assert dash.json()["total_users"] >= 2

    banners = await admin_client.get("/api/v1/admin/banners")
    assert banners.status_code == 200

    settings_res = await admin_client.get("/api/v1/admin/settings")
    assert settings_res.status_code == 200

    # Role management endpoints are disabled in single-admin mode
    roles_res = await admin_client.get("/api/v1/admin/roles")
    assert roles_res.status_code == 404

    # Single admin cannot create a second admin user
    second_admin_res = await admin_client.post(
        "/api/v1/admin/users",
        json={
            "full_name": "Another Admin",
            "email": "secondadmin@example.com",
            "password": "StrongPass123!",
            "roles": ["admin"],
        },
    )
    assert second_admin_res.status_code == 400

    # Admin can create a customer user, and cannot promote them to admin
    new_customer = await admin_client.post(
        "/api/v1/admin/users",
        json={
            "full_name": "Managed Customer",
            "email": "managed@example.com",
            "password": "CustomerPass123!",
            "roles": ["customer"],
        },
    )
    assert new_customer.status_code == 201
    customer_id = new_customer.json()["id"]

    promote_res = await admin_client.patch(
        f"/api/v1/admin/users/{customer_id}/roles",
        json={"roles": ["admin"]},
    )
    assert promote_res.status_code == 400

    # Upload a tiny valid PNG image
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde"
    upload_res = await admin_client.post(
        "/api/v1/admin/media/upload",
        files={"file": ("sample.png", io.BytesIO(png_bytes), "image/png")},
        data={"folder": "banners", "alt_text": "Sample banner"},
    )
    assert upload_res.status_code == 201
    media = upload_res.json()
    assert media["folder"] == "banners"
    assert media["url"].startswith("/uploads/banners/")

    media_list = await admin_client.get("/api/v1/admin/media")
    assert media_list.status_code == 200
    assert len(media_list.json()) == 1

    del_res = await admin_client.delete(f"/api/v1/admin/media/{media['id']}")
    assert del_res.status_code == 200


def test_settings_requires_essential_fields_from_env(monkeypatch, tmp_path):
    for key in ("DATABASE_URL", "JWT_SECRET_KEY", "CORS_ORIGINS"):
        monkeypatch.delenv(key, raising=False)

    with pytest.raises(ValidationError):
        Settings(_env_file=None)

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            DATABASE_URL="   ",
            JWT_SECRET_KEY="test-secret-key-at-least-32-bytes-long",
            CORS_ORIGINS="http://localhost:3000",
        )

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/testdb",
            JWT_SECRET_KEY="   ",
            CORS_ORIGINS="http://localhost:3000",
        )

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/testdb",
            JWT_SECRET_KEY="test-secret-key-at-least-32-bytes-long",
            CORS_ORIGINS=" , ",
        )

    env_file = tmp_path / ".env"
    env_file.write_text(
        'DATABASE_URL="postgresql+asyncpg://user:pass@localhost:5432/testdb"\n'
        'JWT_SECRET_KEY="super-secret-from-env-file-32-chars"\n'
        'CORS_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"\n'
        'ADMIN_EMAIL="owner@example.com"\n'
        'ADMIN_PASSWORD="StrongPassword123!"\n',
        encoding="utf-8",
    )
    loaded = Settings(_env_file=env_file)
    assert loaded.DATABASE_URL == "postgresql+asyncpg://user:pass@localhost:5432/testdb"
    assert loaded.JWT_SECRET_KEY == "super-secret-from-env-file-32-chars"
    assert loaded.cors_origins_list == ["http://localhost:3000", "http://127.0.0.1:3000"]
    assert loaded.admin_email == "owner@example.com"
    assert loaded.admin_password == "StrongPassword123!"


def test_single_admin_role_validation_rules():
    from app.core.constants import ALL_PERMISSION_CODES, DEFAULT_ROLE_PERMISSIONS, UserRole
    from app.core.exceptions import BadRequestException
    from app.models.role import Role
    from app.models.user import User
    from app.services.user_service import _validate_single_admin_roles

    assert list(UserRole) == [UserRole.ADMIN, UserRole.CUSTOMER]
    assert set(DEFAULT_ROLE_PERMISSIONS[UserRole.ADMIN.value]) == set(ALL_PERMISSION_CODES)
    assert DEFAULT_ROLE_PERMISSIONS[UserRole.CUSTOMER.value] == []

    # Creating a new user only allows customer role
    assert _validate_single_admin_roles(["customer"]) == ["customer"]
    with pytest.raises(BadRequestException):
        _validate_single_admin_roles(["admin"])

    # Customer cannot be promoted to admin
    customer = User(full_name="Cust", email="c@example.com", hashed_password="x")
    customer.roles = [Role(name="customer", display_name="Customer")]
    with pytest.raises(BadRequestException):
        _validate_single_admin_roles(["admin"], target_user=customer)

    # Sole admin cannot be demoted
    admin = User(full_name="Admin", email="a@example.com", hashed_password="x")
    admin.roles = [Role(name="admin", display_name="Admin")]
    assert _validate_single_admin_roles(["admin"], target_user=admin) == ["admin"]
    with pytest.raises(BadRequestException):
        _validate_single_admin_roles(["customer"], target_user=admin)


@pytest.mark.asyncio
async def test_admin_dashboard_aggregation_and_inquiry_query_shape(
    admin_client,
    customer_client,
    monkeypatch,
):
    from contextlib import asynccontextmanager
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from sqlalchemy.dialects import postgresql

    from app.repositories.inquiry_repository import InquiryRepository
    from app.services import settings_service

    # Verify InquiryRepository._base_query uses LEFT OUTER JOIN and does not selectinload Property relations
    compiled_inquiry_sql = str(
        InquiryRepository()._base_query().compile(dialect=postgresql.dialect())
    )
    assert "LEFT OUTER JOIN properties" in compiled_inquiry_sql
    assert "LEFT OUTER JOIN agents" in compiled_inquiry_sql

    # Seed properties (Published + Draft) and an inquiry linked to a property
    prop1 = await admin_client.post(
        "/api/v1/admin/properties",
        json={
            "title": "Dashboard House Published",
            "description": "Published house for dashboard aggregation test.",
            "property_type": "House",
            "listing_type": "For Sale",
            "price": "25000000.00",
            "currency": "NPR",
            "province": "Bagmati Province",
            "district": "Kathmandu",
            "municipality": "Kathmandu",
            "address": "Baneshwor, Kathmandu",
            "status": "Published",
        },
    )
    assert prop1.status_code == 201

    prop2 = await admin_client.post(
        "/api/v1/admin/properties",
        json={
            "title": "Dashboard Land Draft",
            "description": "Draft land for dashboard aggregation test.",
            "property_type": "Land",
            "listing_type": "For Rent",
            "price": "500000.00",
            "currency": "NPR",
            "province": "Gandaki Province",
            "district": "Kaski",
            "municipality": "Pokhara",
            "address": "Lakeside, Pokhara",
            "status": "Draft",
        },
    )
    assert prop2.status_code == 201

    inq_res = await customer_client.post(
        "/api/v1/public/inquiries",
        json={
            "property_id": prop1.json()["id"],
            "customer_name": "Sita Gurung",
            "email": "sita@example.com",
            "phone": "+977-9841223344",
            "message": "Interested in visiting this house.",
            "inquiry_type": "Property Inquiry",
        },
    )
    assert inq_res.status_code == 201

    dash = await admin_client.get("/api/v1/admin/dashboard")
    assert dash.status_code == 200
    body = dash.json()
    assert body["total_properties"] == 2
    assert body["published_properties"] == 1
    assert body["draft_properties"] == 1
    assert body["pending_properties"] == 0
    assert body["total_inquiries"] == 1
    assert body["new_inquiries"] == 1
    assert len(body["recent_properties"]) == 2
    assert len(body["recent_inquiries"]) == 1
    assert body["recent_inquiries"][0]["property"]["title"] == "Dashboard House Published"
    assert {item["label"]: item["count"] for item in body["property_stats_by_type"]} == {
        "House": 1,
        "Land": 1,
    }
    assert {item["label"]: item["count"] for item in body["property_stats_by_listing_type"]} == {
        "For Sale": 1,
        "For Rent": 1,
    }

    # Verify concurrent pooled branch in get_admin_dashboard_stats
    fake_pg_engine = SimpleNamespace(dialect=SimpleNamespace(name="postgresql"))
    monkeypatch.setattr(settings_service, "AsyncEngine", type(fake_pg_engine))
    opened_sessions: list[object] = []

    class FakeSessionFactory:
        @asynccontextmanager
        async def __call__(self):
            token = object()
            opened_sessions.append(token)
            yield token

    monkeypatch.setattr(
        settings_service,
        "create_pooled_session_factory",
        lambda _bind: FakeSessionFactory(),
    )
    monkeypatch.setattr(settings_service.property_repo, "get_recent", AsyncMock(return_value=[]))
    monkeypatch.setattr(settings_service.inquiry_repo, "list_recent", AsyncMock(return_value=[]))
    monkeypatch.setattr(
        settings_service,
        "_fetch_dashboard_counts",
        AsyncMock(return_value=(2, 1, 1, 0, 5, 1, 3, 2)),
    )
    monkeypatch.setattr(
        settings_service,
        "_fetch_property_breakdowns",
        AsyncMock(return_value=([], [])),
    )

    pooled_res = await settings_service.get_admin_dashboard_stats(
        SimpleNamespace(bind=fake_pg_engine)  # type: ignore[arg-type]
    )
    assert pooled_res.total_properties == 2
    assert pooled_res.new_inquiries == 2
    assert len(opened_sessions) == 3
