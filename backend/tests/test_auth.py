import pytest


def test_login_and_me(client, admin_headers):
    res = client.get("/api/auth/me", headers=admin_headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["username"] == "admin"
    assert data["is_admin"] is True


def test_register_and_login_flow(client):
    payload = {"username": "newbie", "email": "newbie@example.com", "password": "secret123"}
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 201, res.text
    assert res.json()["is_admin"] is False

    res = client.post("/api/auth/login", data={"username": payload["username"], "password": payload["password"]})
    assert res.status_code == 200, res.text

    # 登录时允许使用 email
    res = client.post("/api/auth/login", data={"username": payload["email"], "password": payload["password"]})
    assert res.status_code == 200, res.text


def test_register_rejects_duplicates(client):
    payload = {"username": "dup", "email": "dup@example.com", "password": "secret123"}
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 201

    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 400
    assert res.json()["detail"] == "Username or email already exists"


@pytest.mark.parametrize(
    "login_payload",
    [
        {"username": "admin", "password": "wrong"},
        {"username": "unknown", "password": "secret"},
    ],
)
def test_login_invalid_credentials(client, login_payload):
    res = client.post("/api/auth/login", data=login_payload)
    assert res.status_code == 400
    assert res.json()["detail"] == "Incorrect username or password"


def test_me_requires_token(client):
    res = client.get("/api/auth/me")
    assert res.status_code == 401
    assert res.json()["detail"] == "Not authenticated"
