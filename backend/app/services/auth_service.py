from app.core.exceptions import ConflictError
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.repositories.interfaces import UserRepositoryProtocol


class AuthService:
    """Handles user registration and authentication business rules."""

    def __init__(self, user_repo: UserRepositoryProtocol) -> None:
        self._user_repo = user_repo

    def register(self, *, name: str, email: str, password: str) -> User:
        """Register a new standard user, rejecting duplicate emails with 409."""
        normalized_email = email.strip().lower()
        if self._user_repo.get_by_email(normalized_email) is not None:
            raise ConflictError("An account with this email is already registered")

        return self._user_repo.create(
            name=name.strip(),
            email=normalized_email,
            password_hash=hash_password(password),
            role=UserRole.USER.value,
        )
