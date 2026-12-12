from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.models.user import User, UserRole
from app.repositories.booking_repo import SQLAlchemyBookingRepository
from app.repositories.event_repo import SQLAlchemyEventRepository
from app.repositories.interfaces import (
    BookingRepositoryProtocol,
    EventRepositoryProtocol,
    UserRepositoryProtocol,
)
from app.repositories.user_repo import SQLAlchemyUserRepository
from app.services.auth_service import AuthService
from app.services.booking_service import BookingService
from app.services.event_service import EventService

_bearer_scheme = HTTPBearer(auto_error=False)


def get_user_repository(db: Session = Depends(get_db)) -> UserRepositoryProtocol:
    """Provide a UserRepositoryProtocol backed by SQLAlchemy."""
    return SQLAlchemyUserRepository(db)


def get_auth_service(
    user_repo: UserRepositoryProtocol = Depends(get_user_repository),
) -> AuthService:
    """Provide AuthService wired with its repository abstraction."""
    return AuthService(user_repo)


def get_event_repository(db: Session = Depends(get_db)) -> EventRepositoryProtocol:
    """Provide an EventRepositoryProtocol backed by SQLAlchemy."""
    return SQLAlchemyEventRepository(db)


def get_event_service(
    event_repo: EventRepositoryProtocol = Depends(get_event_repository),
) -> EventService:
    """Provide EventService wired with its repository abstraction."""
    return EventService(event_repo)


def get_booking_repository(db: Session = Depends(get_db)) -> BookingRepositoryProtocol:
    """Provide a BookingRepositoryProtocol backed by SQLAlchemy."""
    return SQLAlchemyBookingRepository(db)


def get_booking_service(
    booking_repo: BookingRepositoryProtocol = Depends(get_booking_repository),
) -> BookingService:
    """Provide BookingService wired with its repository abstraction."""
    return BookingService(booking_repo)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
    user_repo: UserRepositoryProtocol = Depends(get_user_repository),
) -> User:
    """Validate the Bearer JWT and return the authenticated user."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Authentication required")

    payload = decode_access_token(credentials.credentials)
    try:
        user_id = int(payload["sub"])
    except (ValueError, TypeError) as exc:
        raise UnauthorizedError("Invalid authentication token subject") from exc

    user = user_repo.get_by_id(user_id)
    if user is None:
        raise UnauthorizedError("User account not found")
    return user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the authenticated user has the admin role."""
    if current_user.role != UserRole.ADMIN.value:
        raise ForbiddenError("Administrator access required")
    return current_user
