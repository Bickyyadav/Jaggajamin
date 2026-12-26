import pytest


@pytest.mark.asyncio
async def test_inquiry_submission_and_admin_workflow(admin_client, client):
    agent_res = await admin_client.post(
        "/api/v1/admin/agents",
        json={
            "name": "Bikash Adhikari",
            "phone": "+977-9801112233",
            "email": "bikash@jaggajaminnepal.com",
        },
    )
    assert agent_res.status_code == 201
    agent_id = agent_res.json()["id"]

    # Unauthenticated users cannot submit an inquiry
    anon_inq_res = await client.post(
        "/api/v1/public/inquiries",
        json={
            "customer_name": "Anon User",
            "email": "anon@example.com",
            "phone": "+977-9800000000",
            "message": "I want to inquire without logging in.",
            "inquiry_type": "General",
        },
    )
    assert anon_inq_res.status_code == 401

    # Register & login customer so inquiry links to user_id
    await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Kiran Rai",
            "email": "kiran@example.com",
            "phone": "+977-9849000111",
            "password": "CustomerPass123!",
        },
    )
    await client.post(
        "/api/v1/auth/login",
        json={"email": "kiran@example.com", "password": "CustomerPass123!"},
    )

    inq_res = await client.post(
        "/api/v1/public/inquiries",
        json={
            "customer_name": "Kiran Rai",
            "email": "kiran@example.com",
            "phone": "+977-9849000111",
            "message": "I would like to schedule a site visit this Friday.",
            "inquiry_type": "Schedule Visit",
        },
    )
    assert inq_res.status_code == 201
    inquiry_id = inq_res.json()["id"]
    assert inq_res.json()["status"] == "New"

    # Customer can view their submitted inquiries
    my_inqs = await client.get("/api/v1/auth/me/inquiries")
    assert my_inqs.status_code == 200
    assert my_inqs.json()["meta"]["total"] == 1

    # Admin updates status & assigns agent
    status_res = await admin_client.patch(
        f"/api/v1/admin/inquiries/{inquiry_id}/status",
        json={"status": "In Progress", "admin_notes": "Called customer"},
    )
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "In Progress"

    assign_res = await admin_client.patch(
        f"/api/v1/admin/inquiries/{inquiry_id}/assign",
        json={"assigned_agent_id": agent_id},
    )
    assert assign_res.status_code == 200
    assert assign_res.json()["assigned_agent_id"] == agent_id


@pytest.mark.asyncio
async def test_inquiry_triggers_whatsapp_notification(
    customer_client, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import get_settings
    from app.integrations import whatsapp as whatsapp_integration

    monkeypatch.setenv("WHATSAPP_ENABLED", "true")
    monkeypatch.setenv("WHATSAPP_SERVICE_URL", "http://127.0.0.1:3001")
    monkeypatch.setenv("WHATSAPP_INTERNAL_TOKEN", "test-internal-token")
    monkeypatch.setenv("WHATSAPP_NOTIFY_NUMBER", "9779812345678")
    get_settings.cache_clear()

    captured: list[dict] = []

    class DummyResponse:
        is_success = True
        status_code = 200
        text = '{"success": true}'

    class DummyAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, headers=None, json=None):
            captured.append({"url": url, "headers": headers, "json": json})
            return DummyResponse()

    monkeypatch.setattr(whatsapp_integration.httpx, "AsyncClient", DummyAsyncClient)

    try:
        res = await customer_client.post(
            "/api/v1/public/inquiries",
            json={
                "customer_name": "Sita Gurung",
                "email": "sita@example.com",
                "phone": "+977-9801234567",
                "message": "Interested in visiting the property tomorrow.",
                "inquiry_type": "Schedule Visit",
            },
        )
        assert res.status_code == 201
        assert len(captured) == 1
        req = captured[0]
        assert req["url"] == "http://127.0.0.1:3001/send-message"
        assert req["headers"]["x-internal-token"] == "test-internal-token"
        assert req["json"]["number"] == "9779812345678"
        assert "Sita Gurung" in req["json"]["message"]
        assert "Schedule Visit" in req["json"]["message"]
        assert "+977-9801234567" in req["json"]["message"]
        assert "Interested in visiting the property tomorrow." in req["json"]["message"]
    finally:
        get_settings.cache_clear()


@pytest.mark.asyncio
async def test_inquiry_succeeds_even_if_whatsapp_service_fails(
    customer_client, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import get_settings
    from app.integrations import whatsapp as whatsapp_integration

    monkeypatch.setenv("WHATSAPP_ENABLED", "true")
    monkeypatch.setenv("WHATSAPP_SERVICE_URL", "http://127.0.0.1:3001")
    monkeypatch.setenv("WHATSAPP_INTERNAL_TOKEN", "test-internal-token")
    monkeypatch.setenv("WHATSAPP_NOTIFY_NUMBER", "")
    get_settings.cache_clear()

    class FailingAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, headers=None, json=None):
            raise RuntimeError("WhatsApp service unavailable")

    monkeypatch.setattr(whatsapp_integration.httpx, "AsyncClient", FailingAsyncClient)

    try:
        res = await customer_client.post(
            "/api/v1/public/inquiries",
            json={
                "customer_name": "Ram Thapa",
                "email": "ram@example.com",
                "phone": "+977-9811112222",
                "message": "Please call me back with pricing details.",
                "inquiry_type": "Callback",
            },
        )
        assert res.status_code == 201
        assert res.json()["customer_name"] == "Ram Thapa"
    finally:
        get_settings.cache_clear()


def test_whatsapp_enabled_requires_env_config(monkeypatch: pytest.MonkeyPatch):
    from pydantic import ValidationError
    from app.core.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            DATABASE_URL="sqlite+aiosqlite:///:memory:",
            JWT_SECRET_KEY="test-secret-key-at-least-32-bytes-long",
            CORS_ORIGINS="http://localhost:3000",
            WHATSAPP_ENABLED=True,
        )
