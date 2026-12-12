from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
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

    def login(self, *, email: str, password: str) -> tuple[str, User]:
        """Authenticate a user and return a signed JWT access token and user record."""
        normalized_email = email.strip().lower()
        user = self._user_repo.get_by_email(normalized_email)
        if user is None or not verify_password(password, user.password_hash):
            raise UnauthorizedError("Invalid email or password")

        token = create_access_token(subject=str(user.id), role=user.role)
        return token, user
