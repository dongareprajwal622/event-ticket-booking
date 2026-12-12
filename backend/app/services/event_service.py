from datetime import UTC, datetime
from decimal import Decimal

from app.core.exceptions import ConflictError, NotFoundError
from app.models.event import Event
from app.repositories.interfaces import EventRepositoryProtocol


class EventService:
    """Business logic for creating, querying, updating, and deleting events."""

    def __init__(self, event_repo: EventRepositoryProtocol) -> None:
        self._event_repo = event_repo

    def create_event(
        self,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> Event:
        """Create an event, rejecting duplicate codes with 409 Conflict."""
        normalized_code = code.strip()
        if self._event_repo.get_by_code(normalized_code) is not None:
            raise ConflictError(f"Event with code '{normalized_code}' already exists")

        return self._event_repo.create(
            code=normalized_code,
            name=name.strip(),
            venue=venue.strip(),
            category=category,
            starts_at=starts_at,
            price=price,
            seats_available=seats_available,
            image_url=image_url,
        )

    def list_upcoming(self, *, now: datetime | None = None) -> list[Event]:
        """Return upcoming events ordered chronologically."""
        reference_time = now or datetime.now(UTC)
        return self._event_repo.list_upcoming(now=reference_time)

    def search_events(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        """Search events using optional combinable filter criteria."""
        return self._event_repo.search(
            name=name,
            venue=venue,
            category=category,
            date_from=date_from,
            date_to=date_to,
            min_price=min_price,
            max_price=max_price,
        )

    def update_event(
        self,
        event_id: int,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> Event:
        """Update an existing event, preserving own code and blocking duplicates."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        normalized_code = code.strip()
        existing = self._event_repo.get_by_code(normalized_code)
        if existing is not None and existing.id != event_id:
            raise ConflictError(f"Event with code '{normalized_code}' already exists")

        return self._event_repo.update(
            event,
            code=normalized_code,
            name=name.strip(),
            venue=venue.strip(),
            category=category,
            starts_at=starts_at,
            price=price,
            seats_available=seats_available,
            image_url=image_url,
        )

    def delete_event(self, event_id: int) -> None:
        """Delete an event unless it has confirmed bookings (409 Conflict)."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        if self._event_repo.has_confirmed_bookings(event_id):
            raise ConflictError("Cannot delete event with confirmed bookings")

        self._event_repo.delete(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        """Atomically add whole seats to an event."""
        updated = self._event_repo.add_seats(event_id, seats)
        if updated is None:
            raise NotFoundError(f"Event {event_id} not found")
        return updated

