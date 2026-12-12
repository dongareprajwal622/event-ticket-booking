from dataclasses import dataclass

import pytest

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import decode_access_token, verify_password
from app.services.auth_service import AuthService


@dataclass
class FakeUser:
    id: int
    name: str
    email: str
    password_hash: str
    role: str = "user"


class FakeUserRepository:
    def __init__(self) -> None:
        self._users: list[FakeUser] = []
        self._next_id = 1

    def get_by_id(self, user_id: int) -> FakeUser | None:
        return next((u for u in self._users if u.id == user_id), None)

    def get_by_email(self, email: str) -> FakeUser | None:
        normalized = email.strip().lower()
        return next((u for u in self._users if u.email == normalized), None)

    def create(self, *, name: str, email: str, password_hash: str, role: str) -> FakeUser:
        user = FakeUser(
            id=self._next_id,
            name=name,
            email=email,
            password_hash=password_hash,
            role=role,
        )
        self._next_id += 1
        self._users.append(user)
        return user


def test_register_hashes_password_and_forces_user_role() -> None:
    repo = FakeUserRepository()
    service = AuthService(repo)

    user = service.register(name="Alice", email="Alice@Example.com", password="Password123!")

    assert user.id == 1
    assert user.name == "Alice"
    assert user.email == "alice@example.com"
    assert user.role == "user"
    assert verify_password("Password123!", user.password_hash) is True


def test_register_duplicate_email_raises_conflict() -> None:
    repo = FakeUserRepository()
    service = AuthService(repo)
    service.register(name="Alice", email="alice@example.com", password="Password123!")

    with pytest.raises(ConflictError, match="already registered"):
        service.register(name="Alice Two", email="ALICE@example.com", password="Password123!")


def test_login_returns_token_and_user() -> None:
    repo = FakeUserRepository()
    service = AuthService(repo)
    created = service.register(name="Alice", email="alice@example.com", password="Password123!")

    token, user = service.login(email="ALICE@example.com", password="Password123!")

    assert user.id == created.id
    payload = decode_access_token(token)
    assert payload["sub"] == str(created.id)
    assert payload["role"] == "user"


def test_login_wrong_password_raises_unauthorized() -> None:
    repo = FakeUserRepository()
    service = AuthService(repo)
    service.register(name="Alice", email="alice@example.com", password="Password123!")

    with pytest.raises(UnauthorizedError, match="Invalid email or password"):
        service.login(email="alice@example.com", password="WrongPassword!")


def test_login_unknown_email_raises_unauthorized() -> None:
    repo = FakeUserRepository()
    service = AuthService(repo)

    with pytest.raises(UnauthorizedError, match="Invalid email or password"):
        service.login(email="nobody@example.com", password="Password123!")
