def test_category_and_content_crud(client, admin_headers):
    res = client.post("/api/categories/", json={"name": "Tech", "description": "desc"}, headers=admin_headers)
    assert res.status_code == 201, res.text
    cat_id = res.json()["id"]

    res = client.post(
        "/api/contents/",
        json={"title": "Hello", "summary": "s", "body": "b", "category_id": cat_id, "author_id": 1},
        headers=admin_headers,
    )
    assert res.status_code == 201, res.text
    content_id = res.json()["id"]

    res = client.get("/api/contents/")
    assert res.status_code == 200
    assert any(c["id"] == content_id for c in res.json())

    res = client.get(f"/api/contents/{content_id}")
    assert res.status_code == 200
    assert res.json()["category_id"] == cat_id

    res = client.put(f"/api/contents/{content_id}", json={"summary": "updated"}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["summary"] == "updated"

    res = client.delete(f"/api/contents/{content_id}", headers=admin_headers)
    assert res.status_code == 204


def test_content_requires_valid_relations(client, admin_headers):
    res = client.post(
        "/api/contents/",
        json={"title": "No category", "category_id": 999, "author_id": 1},
        headers=admin_headers,
    )
    assert res.status_code == 400
    assert res.json()["detail"] == "category_id does not exist"


def test_category_write_requires_admin(client):
    res = client.post("/api/categories/", json={"name": "Tech", "description": "desc"})
    assert res.status_code == 401
    assert res.json()["detail"] == "Not authenticated"


def test_setting_crud_and_uniqueness(client, admin_headers):
    res = client.post("/api/settings/", json={"key": "site_name", "value": "TbyeNas"}, headers=admin_headers)
    assert res.status_code == 201, res.text
    setting_id = res.json()["id"]

    res = client.post("/api/settings/", json={"key": "site_name", "value": "dup"}, headers=admin_headers)
    assert res.status_code == 400
    assert res.json()["detail"] == "Setting key already exists"

    res = client.put(f"/api/settings/{setting_id}", json={"value": "Updated"}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["value"] == "Updated"

    res = client.get("/api/settings/", headers=admin_headers)
    assert res.status_code == 200
    assert any(item["id"] == setting_id for item in res.json())

    res = client.delete(f"/api/settings/{setting_id}", headers=admin_headers)
    assert res.status_code == 204


def test_user_admin_crud_and_permissions(client, admin_headers):
    payload = {"username": "editor", "email": "editor@example.com", "password": "secret123", "is_admin": False}
    res = client.post("/api/users/", json=payload, headers=admin_headers)
    assert res.status_code == 201, res.text
    user_id = res.json()["id"]

    res = client.get("/api/users/", headers=admin_headers)
    assert res.status_code == 200
    assert any(u["id"] == user_id for u in res.json())

    user_login = client.post("/api/auth/login", data={"username": payload["username"], "password": payload["password"]})
    assert user_login.status_code == 200
    user_headers = {"Authorization": f"Bearer {user_login.json()['access_token']}"}

    res = client.post("/api/categories/", json={"name": "News"}, headers=user_headers)
    assert res.status_code == 403
    assert res.json()["detail"] == "Admin permission required"

    res = client.put(f"/api/users/{user_id}", json={"is_admin": True}, headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["is_admin"] is True

    res = client.delete(f"/api/users/{user_id}", headers=admin_headers)
    assert res.status_code == 204

    res = client.get(f"/api/users/{user_id}", headers=admin_headers)
    assert res.status_code == 404


def test_public_navigation_endpoint_filters_admin_links(client, admin_headers):
    public_category = client.post(
        "/api/categories/",
        json={"name": "测试导航", "description": "desc", "is_admin_only": False},
        headers=admin_headers,
    )
    assert public_category.status_code == 201
    public_cat_id = public_category.json()["id"]

    private_category = client.post(
        "/api/categories/",
        json={"name": "管理员导航", "description": "secret", "is_admin_only": True},
        headers=admin_headers,
    )
    assert private_category.status_code == 201
    private_cat_id = private_category.json()["id"]

    public_card = client.post(
        "/api/contents/",
        json={
            "title": "公开站点",
            "summary": "公开",
            "body": "",
            "category_id": public_cat_id,
            "author_id": 1,
            "url": "https://example.com",
            "icon_url": "https://logo.clearbit.com/example.com",
            "is_admin_only": False,
        },
        headers=admin_headers,
    )
    assert public_card.status_code == 201

    admin_only = client.post(
        "/api/contents/",
        json={
            "title": "隐藏站点",
            "summary": "只给管理员",
            "body": "",
            "category_id": public_cat_id,
            "author_id": 1,
            "url": "https://hidden.example.com",
            "icon_url": "https://logo.clearbit.com/hidden.example.com",
            "is_admin_only": True,
        },
        headers=admin_headers,
    )
    assert admin_only.status_code == 201

    private_card = client.post(
        "/api/contents/",
        json={
            "title": "隐藏分类站点",
            "summary": "管理员分类",
            "body": "",
            "category_id": private_cat_id,
            "author_id": 1,
            "url": "https://secret.example.com",
            "icon_url": "https://logo.clearbit.com/secret.example.com",
            "is_admin_only": True,
        },
        headers=admin_headers,
    )
    assert private_card.status_code == 201

    public_nav = client.get("/api/navigation/")
    assert public_nav.status_code == 200
    public_payload = public_nav.json()
    assert public_payload["blog"]["title"]
    assert public_payload["record_info"] is not None
    assert public_payload["footer"]["text"]

    public_target = next(cat for cat in public_payload["categories"] if cat["id"] == public_cat_id)
    assert len(public_target["links"]) == 1
    assert public_target["links"][0]["title"] == "公开站点"
    assert all(link["title"] != "隐藏站点" for link in public_target["links"])
    assert all(cat["id"] != private_cat_id for cat in public_payload["categories"])

    admin_nav = client.get("/api/navigation/", headers=admin_headers)
    assert admin_nav.status_code == 200
    admin_payload = admin_nav.json()
    private_target = next(cat for cat in admin_payload["categories"] if cat["id"] == private_cat_id)
    assert private_target["is_admin_only"] is True
    assert len(private_target["links"]) == 1
    assert private_target["links"][0]["title"] == "隐藏分类站点"
    assert admin_payload["footer"]["text"]

    admin_public_target = next(cat for cat in admin_payload["categories"] if cat["id"] == public_cat_id)
    assert len(admin_public_target["links"]) == 2
