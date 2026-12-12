from datetime import UTC, date, datetime, time
from decimal import Decimal

from fastapi import Query

from app.models.event import EventCategory
from app.schemas.common import ensure_utc_datetime
from app.schemas.event import EventResponse
from app.services.event_service import EventService


def normalize_date_bound(value: datetime | date | None, *, end_of_day: bool) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return ensure_utc_datetime(value)
    bound_time = time.max if end_of_day else time.min
    return datetime.combine(value, bound_time, tzinfo=UTC)


class EventSearchQuery:
    """Shared FastAPI query parameters for upcoming event search."""

    def __init__(
        self,
        name: str | None = Query(default=None),
        venue: str | None = Query(default=None),
        category: EventCategory | None = Query(default=None),
        date_from: datetime | date | None = Query(default=None),
        date_to: datetime | date | None = Query(default=None),
        min_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
        max_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
    ) -> None:
        self.name = name
        self.venue = venue
        self.category = category
        self.date_from = date_from
        self.date_to = date_to
        self.min_price = min_price
        self.max_price = max_price


def list_upcoming_response(event_service: EventService) -> list[EventResponse]:
    return [EventResponse.model_validate(e) for e in event_service.list_upcoming()]


def search_events_response(
    event_service: EventService, filters: EventSearchQuery
) -> list[EventResponse]:
    events = event_service.search_events(
        name=filters.name,
        venue=filters.venue,
        category=filters.category.value if filters.category else None,
        date_from=normalize_date_bound(filters.date_from, end_of_day=False),
        date_to=normalize_date_bound(filters.date_to, end_of_day=True),
        min_price=filters.min_price,
        max_price=filters.max_price,
    )
    return [EventResponse.model_validate(e) for e in events]
