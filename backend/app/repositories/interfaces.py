from datetime import datetime
from decimal import Decimal
from typing import Protocol

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User


class UserRepositoryProtocol(Protocol):
    """Persistence contract for User entities."""

    def get_by_id(self, user_id: int) -> User | None: ...

    def get_by_email(self, email: str) -> User | None: ...

    def create(self, *, name: str, email: str, password_hash: str, role: str) -> User: ...


class EventRepositoryProtocol(Protocol):
    """Persistence contract for Event entities."""

    def get_by_id(self, event_id: int) -> Event | None: ...

    def get_by_code(self, code: str) -> Event | None: ...

    def create(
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
    ) -> Event: ...

    def list_upcoming(self, *, now: datetime) -> list[Event]: ...

    def search(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]: ...

    def update(
        self,
        event: Event,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> Event: ...

    def has_confirmed_bookings(self, event_id: int) -> bool: ...

    def delete(self, event: Event) -> None: ...

    def add_seats(self, event_id: int, seats: int) -> Event | None: ...


class BookingRepositoryProtocol(Protocol):
    """Persistence contract for Booking entities and atomic seat updates."""

    def get_event(self, event_id: int) -> Event | None: ...

    def create_booking_atomic(
        self,
        *,
        user_id: int,
        event: Event,
        tickets: int,
        total_price: Decimal,
        booked_at: datetime,
    ) -> Booking | None: ...

    def list_by_user(self, user_id: int) -> list[Booking]: ...

    def get_by_id(self, booking_id: int) -> Booking | None: ...

    def cancel_booking_atomic(self, booking_id: int) -> Booking | None: ...
