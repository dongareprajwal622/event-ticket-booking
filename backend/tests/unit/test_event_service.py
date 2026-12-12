from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from app.core.exceptions import ConflictError, NotFoundError
from app.services.event_service import EventService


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
    image_url: str | None = None


class FakeEventRepository:
    def __init__(self) -> None:
        self._events: list[FakeEvent] = []
        self._confirmed_booking_event_ids: set[int] = set()
        self._next_id = 1

    def get_by_id(self, event_id: int) -> FakeEvent | None:
        return next((e for e in self._events if e.id == event_id), None)

    def get_by_code(self, code: str) -> FakeEvent | None:
        return next((e for e in self._events if e.code == code), None)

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
    ) -> FakeEvent:
        event = FakeEvent(
            id=self._next_id,
            code=code,
            name=name,
            venue=venue,
            category=category,
            starts_at=starts_at,
            price=price,
            seats_available=seats_available,
            image_url=image_url,
        )
        self._next_id += 1
        self._events.append(event)
        return event

    def list_upcoming(self, *, now: datetime) -> list[FakeEvent]:
        return sorted(
            [e for e in self._events if e.starts_at > now],
            key=lambda e: e.starts_at,
        )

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
    ) -> list[FakeEvent]:
        results = list(self._events)
        if name:
            results = [e for e in results if name.lower() in e.name.lower()]
        if venue:
            results = [e for e in results if venue.lower() in e.venue.lower()]
        if category:
            results = [e for e in results if e.category == category]
        if date_from:
            results = [e for e in results if e.starts_at >= date_from]
        if date_to:
            results = [e for e in results if e.starts_at <= date_to]
        if min_price is not None:
            results = [e for e in results if e.price >= min_price]
        if max_price is not None:
            results = [e for e in results if e.price <= max_price]
        stmt_list = sorted(results, key=lambda e: e.starts_at)
        return stmt_list

    def update(
        self,
        event: FakeEvent,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> FakeEvent:
        event.code = code
        event.name = name
        event.venue = venue
        event.category = category
        event.starts_at = starts_at
        event.price = price
        event.seats_available = seats_available
        event.image_url = image_url
        return event

    def has_confirmed_bookings(self, event_id: int) -> bool:
        return event_id in self._confirmed_booking_event_ids

    def delete(self, event: FakeEvent) -> None:
        self._events = [e for e in self._events if e.id != event.id]

    def add_seats(self, event_id: int, seats: int) -> FakeEvent | None:
        event = self.get_by_id(event_id)
        if event is None:
            return None
        event.seats_available += seats
        return event


def test_create_event_succeeds() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    starts_at = datetime.now(UTC) + timedelta(days=5)

    created = service.create_event(
        code="ROCK-01",
        name="Rock Night",
        venue="Arena",
        category="concert",
        starts_at=starts_at,
        price=Decimal("45.00"),
        seats_available=200,
    )

    assert created.id == 1
    assert created.code == "ROCK-01"
    assert created.seats_available == 200


def test_create_event_duplicate_code_raises_conflict() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    starts_at = datetime.now(UTC) + timedelta(days=5)

    service.create_event(
        code="ROCK-01",
        name="Rock Night",
        venue="Arena",
        category="concert",
        starts_at=starts_at,
        price=Decimal("45.00"),
        seats_available=200,
    )

    with pytest.raises(ConflictError, match="ROCK-01"):
        service.create_event(
            code="ROCK-01",
            name="Another Event",
            venue="Hall B",
            category="concert",
            starts_at=starts_at,
            price=Decimal("50.00"),
            seats_available=100,
        )


def test_list_upcoming_events_filters_past_and_orders_ascending() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    now = datetime.now(UTC)
    service.create_event(
        code="PAST-1",
        name="Past",
        venue="V",
        category="concert",
        starts_at=now - timedelta(hours=1),
        price=Decimal("10.00"),
        seats_available=10,
    )
    service.create_event(
        code="LATER-2",
        name="Later",
        venue="V",
        category="concert",
        starts_at=now + timedelta(days=5),
        price=Decimal("10.00"),
        seats_available=10,
    )
    service.create_event(
        code="SOON-1",
        name="Soon",
        venue="V",
        category="concert",
        starts_at=now + timedelta(days=1),
        price=Decimal("10.00"),
        seats_available=10,
    )

    upcoming = service.list_upcoming(now=now)
    assert [e.code for e in upcoming] == ["SOON-1", "LATER-2"]


def test_search_events_combines_filters() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    now = datetime.now(UTC)
    service.create_event(
        code="C1",
        name="Indie Rock Night",
        venue="Blue Arena",
        category="concert",
        starts_at=now + timedelta(days=3),
        price=Decimal("40.00"),
        seats_available=50,
    )
    service.create_event(
        code="C2",
        name="Indie Jazz Night",
        venue="City Theatre",
        category="concert",
        starts_at=now + timedelta(days=6),
        price=Decimal("80.00"),
        seats_available=50,
    )

    found = service.search_events(
        name="indie",
        venue="blue",
        category="concert",
        min_price=Decimal("30.00"),
        max_price=Decimal("50.00"),
    )
    assert [e.code for e in found] == ["C1"]


def test_update_event_allows_keeping_own_code() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    now = datetime.now(UTC)
    created = service.create_event(
        code="OWN-1",
        name="Old Name",
        venue="Old Venue",
        category="concert",
        starts_at=now + timedelta(days=5),
        price=Decimal("20.00"),
        seats_available=10,
    )

    updated = service.update_event(
        created.id,
        code="OWN-1",
        name="New Name",
        venue="New Venue",
        category="theatre",
        starts_at=now + timedelta(days=6),
        price=Decimal("30.00"),
        seats_available=25,
    )
    assert updated.name == "New Name"
    assert updated.code == "OWN-1"


def test_update_event_conflict_with_other_event_code() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    now = datetime.now(UTC)
    service.create_event(
        code="EVT-A",
        name="A",
        venue="V",
        category="concert",
        starts_at=now + timedelta(days=2),
        price=Decimal("10.00"),
        seats_available=10,
    )
    second = service.create_event(
        code="EVT-B",
        name="B",
        venue="V",
        category="concert",
        starts_at=now + timedelta(days=3),
        price=Decimal("10.00"),
        seats_available=10,
    )

    with pytest.raises(ConflictError, match="EVT-A"):
        service.update_event(
            second.id,
            code="EVT-A",
            name="B",
            venue="V",
            category="concert",
            starts_at=now + timedelta(days=3),
            price=Decimal("10.00"),
            seats_available=10,
        )


def test_update_missing_event_raises_not_found() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)

    with pytest.raises(NotFoundError):
        service.update_event(
            999,
            code="NONE",
            name="X",
            venue="Y",
            category="concert",
            starts_at=datetime.now(UTC) + timedelta(days=1),
            price=Decimal("10.00"),
            seats_available=5,
        )


def test_delete_event_succeeds_without_confirmed_bookings() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    created = service.create_event(
        code="DEL-1",
        name="Delete Me",
        venue="V",
        category="concert",
        starts_at=datetime.now(UTC) + timedelta(days=2),
        price=Decimal("10.00"),
        seats_available=5,
    )

    service.delete_event(created.id)
    assert repo.get_by_id(created.id) is None


def test_delete_event_with_confirmed_bookings_raises_conflict() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    created = service.create_event(
        code="DEL-2",
        name="Busy Event",
        venue="V",
        category="concert",
        starts_at=datetime.now(UTC) + timedelta(days=2),
        price=Decimal("10.00"),
        seats_available=5,
    )
    repo._confirmed_booking_event_ids.add(created.id)

    with pytest.raises(ConflictError, match="confirmed bookings"):
        service.delete_event(created.id)


def test_delete_missing_event_raises_not_found() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)

    with pytest.raises(NotFoundError):
        service.delete_event(999)


def test_add_seats_increments_seats_available() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    created = service.create_event(
        code="SEAT-1",
        name="Seat Show",
        venue="V",
        category="concert",
        starts_at=datetime.now(UTC) + timedelta(days=2),
        price=Decimal("10.00"),
        seats_available=10,
    )

    updated = service.add_seats(created.id, 15)
    assert updated.seats_available == 25


def test_add_seats_missing_event_raises_not_found() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)

    with pytest.raises(NotFoundError):
        service.add_seats(999, 5)


def test_create_and_update_event_preserves_image_url() -> None:
    repo = FakeEventRepository()
    service = EventService(repo)
    starts_at = datetime.now(UTC) + timedelta(days=3)

    created = service.create_event(
        code="IMG-01",
        name="Visual Concert",
        venue="Arena",
        category="concert",
        starts_at=starts_at,
        price=Decimal("40.00"),
        seats_available=50,
        image_url="https://images.unsplash.com/photo-1470225620780-dba8ba36b745",
    )
    assert created.image_url == "https://images.unsplash.com/photo-1470225620780-dba8ba36b745"

    updated = service.update_event(
        created.id,
        code="IMG-01",
        name="Visual Concert",
        venue="Arena",
        category="concert",
        starts_at=starts_at,
        price=Decimal("40.00"),
        seats_available=50,
        image_url="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
    )
    assert updated.image_url == "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3"

