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
