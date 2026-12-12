from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from app.core.exceptions import ConflictError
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


class FakeEventRepository:
    def __init__(self) -> None:
        self._events: list[FakeEvent] = []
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
        )
        self._next_id += 1
        self._events.append(event)
        return event

    def list_upcoming(self, *, now: datetime) -> list[FakeEvent]:
        return sorted(
            [e for e in self._events if e.starts_at > now],
            key=lambda e: e.starts_at,
        )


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

