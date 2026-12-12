from datetime import date, datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_event_service
from app.models.event import EventCategory
from app.routers.events import _normalize_date_bound
from app.schemas.event import EventResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/public/events", tags=["public-events"])


@router.get("", response_model=list[EventResponse])
def list_public_upcoming_events(
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """List upcoming events publicly without requiring authentication."""
    events = event_service.list_upcoming()
    return [EventResponse.model_validate(e) for e in events]


@router.get("/search", response_model=list[EventResponse])
def search_public_events(
    name: str | None = Query(default=None),
    venue: str | None = Query(default=None),
    category: EventCategory | None = Query(default=None),
    date_from: datetime | date | None = Query(default=None),
    date_to: datetime | date | None = Query(default=None),
    min_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
    max_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """Search events publicly with the same optional combinable filters."""
    events = event_service.search_events(
        name=name,
        venue=venue,
        category=category.value if category else None,
        date_from=_normalize_date_bound(date_from, end_of_day=False),
        date_to=_normalize_date_bound(date_to, end_of_day=True),
        min_price=min_price,
        max_price=max_price,
    )
    return [EventResponse.model_validate(e) for e in events]
