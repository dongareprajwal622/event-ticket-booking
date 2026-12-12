from datetime import UTC, datetime, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password
from app.models.event import Event
from app.models.user import User, UserRole


def create_user(
    db: Session,
    *,
    name: str = "Test User",
    email: str = "user@example.com",
    password: str = "Password123!",
    role: str = UserRole.USER.value,
) -> User:
    """Create and persist a user record for tests."""
    user = User(
        name=name,
        email=email.strip().lower(),
        password_hash=hash_password(password),
        role=role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def create_admin(
    db: Session,
    *,
    name: str = "Test Admin",
    email: str = "admin@example.com",
    password: str = "AdminPass123!",
) -> User:
    """Create and persist an admin user record for tests."""
    return create_user(db, name=name, email=email, password=password, role=UserRole.ADMIN.value)


def auth_headers_for(user: User) -> dict[str, str]:
    """Build Authorization Bearer header for a test user."""
    token = create_access_token(subject=str(user.id), role=user.role)
    return {"Authorization": f"Bearer {token}"}


def event_payload(**overrides: Any) -> dict[str, Any]:
    """Build a valid JSON payload for creating/updating an event."""
    starts_at = datetime.now(UTC) + timedelta(days=7)
    data: dict[str, Any] = {
        "code": "CONF-2026",
        "name": "Global Tech Conference",
        "venue": "Metro Convention Center",
        "category": "conference",
        "starts_at": starts_at.isoformat(),
        "price": str(Decimal("99.50")),
        "seats_available": 100,
    }
    data.update(overrides)
    return data


def create_event(
    db: Session,
    *,
    code: str = "EVT-001",
    name: str = "Sample Event",
    venue: str = "Main Hall",
    category: str = "concert",
    starts_at: datetime | None = None,
    price: Decimal = Decimal("50.00"),
    seats_available: int = 50,
) -> Event:
    """Create and persist an Event record for tests."""
    event = Event(
        code=code,
        name=name,
        venue=venue,
        category=category,
        starts_at=starts_at or (datetime.now(UTC) + timedelta(days=5)),
        price=price,
        seats_available=seats_available,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

