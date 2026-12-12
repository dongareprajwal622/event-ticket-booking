from dataclasses import dataclass

import pytest
from fastapi.security import HTTPAuthorizationCredentials

from app.core.dependencies import get_current_user, require_admin
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import create_access_token


@dataclass
class FakeUser:
    id: int
    name: str
    email: str
    password_hash: str
    role: str


class FakeUserRepo:
    def __init__(self, users: list[FakeUser]) -> None:
        self._users = users

    def get_by_id(self, user_id: int) -> FakeUser | None:
        return next((u for u in self._users if u.id == user_id), None)

    def get_by_email(self, email: str) -> FakeUser | None:
        return next((u for u in self._users if u.email == email), None)

    def create(self, *, name: str, email: str, password_hash: str, role: str) -> FakeUser:
        raise NotImplementedError


def test_get_current_user_missing_credentials_raises_401() -> None:
    repo = FakeUserRepo([])
    with pytest.raises(UnauthorizedError):
        get_current_user(credentials=None, user_repo=repo)


def test_get_current_user_invalid_token_raises_401() -> None:
    repo = FakeUserRepo([])
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials="bad-token")
    with pytest.raises(UnauthorizedError):
        get_current_user(credentials=creds, user_repo=repo)


def test_get_current_user_unknown_user_raises_401() -> None:
    repo = FakeUserRepo([])
    token = create_access_token(subject="999", role="user")
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    with pytest.raises(UnauthorizedError):
        get_current_user(credentials=creds, user_repo=repo)


def test_get_current_user_returns_matching_user() -> None:
    user = FakeUser(id=7, name="Test", email="t@example.com", password_hash="x", role="user")
    repo = FakeUserRepo([user])
    token = create_access_token(subject="7", role="user")
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)

    result = get_current_user(credentials=creds, user_repo=repo)
    assert result.id == 7


def test_require_admin_rejects_standard_user_with_403() -> None:
    user = FakeUser(id=1, name="Regular", email="u@example.com", password_hash="x", role="user")
    with pytest.raises(ForbiddenError):
        require_admin(current_user=user)


def test_require_admin_allows_admin_user() -> None:
    admin = FakeUser(id=2, name="Admin", email="a@example.com", password_hash="x", role="admin")
    assert require_admin(current_user=admin) is admin

