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
