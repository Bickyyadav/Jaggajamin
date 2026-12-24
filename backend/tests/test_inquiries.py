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
