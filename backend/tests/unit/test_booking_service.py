from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from app.core.exceptions import BadRequestError, ConflictError, ForbiddenError, NotFoundError
from app.models.booking import BookingStatus
from app.services.booking_service import BookingService


@dataclass
class FakeEvent:
    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Decimal
    seats_available: int


@dataclass
class FakeBooking:
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: str
    event: FakeEvent


class FakeBookingRepository:
    def __init__(self, events: list[FakeEvent] | None = None) -> None:
        self.events = {e.id: e for e in (events or [])}
        self.bookings: list[FakeBooking] = []
        self._next_id = 1

    def get_event(self, event_id: int) -> FakeEvent | None:
        return self.events.get(event_id)

    def create_booking_atomic(
        self,
        *,
        user_id: int,
        event: FakeEvent,
        tickets: int,
        total_price: Decimal,
        booked_at: datetime,
    ) -> FakeBooking | None:
        if event.seats_available < tickets:
            return None
        event.seats_available -= tickets
        booking = FakeBooking(
            id=self._next_id,
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            total_price=total_price,
            booked_at=booked_at,
            status=BookingStatus.CONFIRMED.value,
            event=event,
        )
        self._next_id += 1
        self.bookings.append(booking)
        return booking

    def list_by_user(self, user_id: int) -> list[FakeBooking]:
        return sorted(
            [b for b in self.bookings if b.user_id == user_id],
            key=lambda b: (b.booked_at, b.id),
            reverse=True,
        )

    def get_by_id(self, booking_id: int) -> FakeBooking | None:
        return next((b for b in self.bookings if b.id == booking_id), None)

    def cancel_booking_atomic(self, booking_id: int) -> FakeBooking | None:
        booking = self.get_by_id(booking_id)
        if booking is None or booking.status != BookingStatus.CONFIRMED.value:
            return None
        booking.status = BookingStatus.CANCELLED.value
        booking.event.seats_available += booking.tickets
        return booking


def _make_event(
    *,
    event_id: int = 1,
    starts_at: datetime | None = None,
    price: Decimal = Decimal("40.00"),
    seats_available: int = 10,
) -> FakeEvent:
    return FakeEvent(
        id=event_id,
        code="EVT-1",
        name="Concert",
        venue="Hall",
        category="concert",
        starts_at=starts_at or (datetime.now(UTC) + timedelta(days=3)),
        price=price,
        seats_available=seats_available,
    )


def test_book_tickets_succeeds_and_computes_total_price() -> None:
    now = datetime.now(UTC)
    event = _make_event(price=Decimal("25.50"), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)

    booking = service.book_tickets(user_id=7, event_id=1, tickets=3, now=now)

    assert booking.user_id == 7
    assert booking.event_id == 1
    assert booking.tickets == 3
    assert booking.total_price == Decimal("76.50")
    assert booking.status == BookingStatus.CONFIRMED.value
    assert booking.booked_at == now
    assert event.seats_available == 7


def test_book_missing_event_raises_not_found() -> None:
    repo = FakeBookingRepository([])
    service = BookingService(repo)

    with pytest.raises(NotFoundError):
        service.book_tickets(user_id=1, event_id=999, tickets=1)


def test_book_past_event_raises_bad_request() -> None:
    now = datetime.now(UTC)
    event = _make_event(starts_at=now - timedelta(minutes=1), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)

    with pytest.raises(BadRequestError, match="started"):
        service.book_tickets(user_id=1, event_id=1, tickets=2, now=now)

    assert event.seats_available == 10


def test_book_more_than_available_seats_raises_conflict_and_leaves_seats() -> None:
    event = _make_event(seats_available=2)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)

    with pytest.raises(ConflictError, match="seats"):
        service.book_tickets(user_id=1, event_id=1, tickets=3)

    assert event.seats_available == 2


def test_list_my_bookings_returns_only_user_bookings_newest_first() -> None:
    now = datetime.now(UTC)
    event = _make_event(seats_available=20)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)

    b1 = service.book_tickets(user_id=1, event_id=1, tickets=1, now=now)
    service.book_tickets(user_id=2, event_id=1, tickets=2, now=now + timedelta(seconds=1))
    b3 = service.book_tickets(user_id=1, event_id=1, tickets=3, now=now + timedelta(seconds=2))

    mine = service.list_my_bookings(user_id=1)
    assert [b.id for b in mine] == [b3.id, b1.id]


def test_cancel_booking_sets_cancelled_and_returns_seats() -> None:
    now = datetime.now(UTC)
    event = _make_event(starts_at=now + timedelta(days=2), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)
    booking = service.book_tickets(user_id=1, event_id=1, tickets=4, now=now)
    assert event.seats_available == 6

    cancelled = service.cancel_booking(booking_id=booking.id, user_id=1, now=now)
    assert cancelled.status == BookingStatus.CANCELLED.value
    assert event.seats_available == 10


def test_cancel_booking_non_owner_raises_forbidden() -> None:
    now = datetime.now(UTC)
    event = _make_event(starts_at=now + timedelta(days=2), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)
    booking = service.book_tickets(user_id=1, event_id=1, tickets=2, now=now)

    with pytest.raises(ForbiddenError):
        service.cancel_booking(booking_id=booking.id, user_id=2, now=now)
    assert event.seats_available == 8


def test_cancel_booking_after_event_start_raises_bad_request() -> None:
    now = datetime.now(UTC)
    event = _make_event(starts_at=now + timedelta(hours=1), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)
    booking = service.book_tickets(user_id=1, event_id=1, tickets=2, now=now)

    with pytest.raises(BadRequestError, match="started"):
        service.cancel_booking(
            booking_id=booking.id,
            user_id=1,
            now=now + timedelta(hours=2),
        )
    assert event.seats_available == 8


def test_cancel_booking_twice_raises_conflict() -> None:
    now = datetime.now(UTC)
    event = _make_event(starts_at=now + timedelta(days=2), seats_available=10)
    repo = FakeBookingRepository([event])
    service = BookingService(repo)
    booking = service.book_tickets(user_id=1, event_id=1, tickets=2, now=now)
    service.cancel_booking(booking_id=booking.id, user_id=1, now=now)

    with pytest.raises(ConflictError, match="already cancelled"):
        service.cancel_booking(booking_id=booking.id, user_id=1, now=now)
    assert event.seats_available == 10


def test_cancel_missing_booking_raises_not_found() -> None:
    repo = FakeBookingRepository([])
    service = BookingService(repo)

    with pytest.raises(NotFoundError):
        service.cancel_booking(booking_id=999, user_id=1)

