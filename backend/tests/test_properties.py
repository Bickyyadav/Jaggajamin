import pytest


@pytest.mark.asyncio
async def test_property_lifecycle_filters_images_and_favorites(admin_client, client):
    # Create category, hierarchical locations, and agent
    cat_res = await admin_client.post(
        "/api/v1/admin/categories",
        json={"name": "Residential House", "description": "Modern homes", "sort_order": 1},
    )
    assert cat_res.status_code == 201
    category = cat_res.json()

    prov_res = await admin_client.post(
        "/api/v1/admin/locations",
        json={"name": "Bagmati Province", "location_type": "Province", "is_popular": False},
    )
    assert prov_res.status_code == 201
    province_id = prov_res.json()["id"]

    dist_res = await admin_client.post(
        "/api/v1/admin/locations",
        json={
            "name": "Kathmandu",
            "location_type": "District",
            "parent_id": province_id,
            "is_popular": True,
        },
    )
    assert dist_res.status_code == 201
    location = dist_res.json()

    agent_res = await admin_client.post(
        "/api/v1/admin/agents",
        json={
            "name": "Ram Thapa",
            "phone": "+977-9851000000",
            "email": "ram@jaggajaminnepal.com",
            "designation": "Senior Property Advisor",
            "is_featured": True,
        },
    )
    assert agent_res.status_code == 201
    agent = agent_res.json()

    # Create Draft property first
    prop_res = await admin_client.post(
        "/api/v1/admin/properties",
        json={
            "title": "Modern 2.5 Storey House in Budhanilkantha",
            "description": "Spacious house with garden and parking in peaceful area.",
            "property_type": "House",
            "listing_type": "For Sale",
            "price": "35000000.00",
            "currency": "NPR",
            "province": "Bagmati Province",
            "district": "Kathmandu",
            "municipality": "Budhanilkantha",
            "area_name": "Hattigauda",
            "address": "Hattigauda Chowk, Budhanilkantha",
            "bedrooms": 4,
            "bathrooms": 4,
            "kitchens": 2,
            "parking_spaces": 2,
            "land_area": "5.00",
            "land_area_unit": "Aana",
            "status": "Draft",
            "is_featured": False,
            "category_id": category["id"],
            "location_id": location["id"],
            "agent_id": agent["id"],
            "images": [
                {"image_url": "https://example.com/img1.jpg", "is_primary": False, "sort_order": 0},
                {"image_url": "https://example.com/img2.jpg", "is_primary": True, "sort_order": 1},
            ],
        },
    )
    assert prop_res.status_code == 201
    prop = prop_res.json()
    assert prop["currency"] == "NPR"
    assert prop["price"] == "35000000.00"
    assert len(prop["images"]) == 2

    # Draft property must NOT be visible on public APIs
    pub_draft = await client.get(f"/api/v1/public/properties/{prop['slug']}")
    assert pub_draft.status_code == 404

    # Publish & feature property
    pub_patch = await admin_client.patch(
        f"/api/v1/admin/properties/{prop['id']}/status",
        json={"status": "Published"},
    )
    assert pub_patch.status_code == 200
    assert pub_patch.json()["status"] == "Published"

    feat_patch = await admin_client.patch(
        f"/api/v1/admin/properties/{prop['id']}/featured",
        json={"is_featured": True},
    )
    assert feat_patch.status_code == 200
    assert feat_patch.json()["is_featured"] is True

    # Public detail, search, featured, latest
    detail = await client.get(f"/api/v1/public/properties/{prop['slug']}")
    assert detail.status_code == 200
    assert detail.json()["agent"]["name"] == "Ram Thapa"

    search = await client.get(
        "/api/v1/public/properties/search",
        params={
            "keyword": "Budhanilkantha",
            "property_type": "House",
            "listing_type": "For Sale",
            "min_price": "20000000",
            "max_price": "40000000",
            "bedrooms": 3,
        },
    )
    assert search.status_code == 200
    assert search.json()["meta"]["total"] == 1

    featured = await client.get("/api/v1/public/properties/featured")
    assert featured.status_code == 200
    assert len(featured.json()) == 1

    # Reorder & update primary image
    img1_id = prop["images"][0]["id"]
    img2_id = prop["images"][1]["id"]
    reorder_res = await admin_client.patch(
        f"/api/v1/admin/properties/{prop['id']}/images/reorder",
        json={"image_ids": [img2_id, img1_id]},
    )
    assert reorder_res.status_code == 200
    assert reorder_res.json()[0]["id"] == img2_id

    # Customer registers and saves favorite
    await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Buyer One",
            "email": "buyer@example.com",
            "password": "BuyerPassword123!",
        },
    )
    await client.post(
        "/api/v1/auth/login",
        json={"email": "buyer@example.com", "password": "BuyerPassword123!"},
    )
    fav_add = await client.post(f"/api/v1/auth/me/favorites/{prop['id']}")
    assert fav_add.status_code == 201
    fav_list = await client.get("/api/v1/auth/me/favorites")
    assert fav_list.status_code == 200
    assert len(fav_list.json()) == 1
    fav_del = await client.delete(f"/api/v1/auth/me/favorites/{prop['id']}")
    assert fav_del.status_code == 200
