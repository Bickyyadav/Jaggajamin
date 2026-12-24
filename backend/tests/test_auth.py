import pytest


@pytest.mark.asyncio
async def test_customer_register_login_refresh_change_password_and_logout(client):
    # Register customer
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Sita Sharma",
            "email": "sita@example.com",
            "phone": "+977-9841000000",
            "password": "CustomerPass123!",
        },
    )
    assert reg_res.status_code == 201
    reg_body = reg_res.json()
    assert reg_body["email"] == "sita@example.com"
    assert reg_body["roles"] == ["customer"]
    assert "hashed_password" not in reg_body

    # Duplicate email must fail with 409
    dup_res = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Sita Duplicate",
            "email": "sita@example.com",
            "password": "CustomerPass123!",
        },
    )
    assert dup_res.status_code == 409

    # Customer cannot use admin login endpoint
    admin_attempt = await client.post(
        "/api/v1/auth/admin/login",
        json={"email": "sita@example.com", "password": "CustomerPass123!"},
    )
    assert admin_attempt.status_code == 403

    # Login sets HttpOnly cookies and never exposes refresh_token in body
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "sita@example.com", "password": "CustomerPass123!"},
    )
    assert login_res.status_code == 200
    assert "access_token" in login_res.cookies
    assert "refresh_token" in login_res.cookies
    assert "refresh_token" not in login_res.json()

    # /me returns authenticated profile
    me_res = await client.get("/api/v1/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["full_name"] == "Sita Sharma"

    # Update profile
    upd_res = await client.put(
        "/api/v1/auth/me",
        json={"full_name": "Sita Devi Sharma"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["full_name"] == "Sita Devi Sharma"

    # Refresh token rotates cookies
    refresh_res = await client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    assert "access_token" in refresh_res.cookies

    # Change password
    cp_res = await client.post(
        "/api/v1/auth/change-password",
        json={
            "current_password": "CustomerPass123!",
            "new_password": "NewStrongPass456!",
        },
    )
    assert cp_res.status_code == 200

    # Logout clears cookies
    logout_res = await client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 200

    after_logout = await client.get("/api/v1/auth/me")
    assert after_logout.status_code == 401
