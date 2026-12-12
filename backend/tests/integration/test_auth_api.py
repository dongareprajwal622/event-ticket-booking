from fastapi.testclient import TestClient


def test_register_creates_user_and_ignores_role_override(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Prajwal",
            "email": "Prajwal@Example.com",
            "password": "StrongPassword123!",
            "role": "admin",
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Prajwal"
    assert data["email"] == "prajwal@example.com"
    assert data["role"] == "user"
    assert "id" in data
    assert "password_hash" not in data
    assert "password" not in data


def test_register_duplicate_email_returns_409(client: TestClient) -> None:
    payload = {
        "name": "Alice",
        "email": "alice@example.com",
        "password": "StrongPassword123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 409
    assert "detail" in second.json()


def test_register_invalid_payload_returns_422_with_detail(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={"name": "", "email": "not-an-email", "password": "123"},
    )

    assert response.status_code == 422
    body = response.json()
    assert isinstance(body.get("detail"), str)
    assert len(body["detail"]) > 0


def test_login_returns_access_token_and_user_info(client: TestClient) -> None:
    client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "Password123!"},
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "BOB@example.com", "password": "Password123!"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["token_type"] == "bearer"
    assert isinstance(data["access_token"], str)
    assert data["user"]["email"] == "bob@example.com"
    assert data["user"]["role"] == "user"
    assert "password_hash" not in data["user"]


def test_login_invalid_credentials_returns_401(client: TestClient) -> None:
    client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "Password123!"},
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "WrongPassword!"},
    )

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid email or password"}
