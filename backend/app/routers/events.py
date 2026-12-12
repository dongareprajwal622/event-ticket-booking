from datetime import UTC, date, datetime, time
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_booking_service,
    get_current_user,
    get_event_service,
    require_admin,
)
from app.models.event import EventCategory
from app.models.user import User
from app.schemas.booking import BookEventRequest, BookingResponse
from app.schemas.common import ensure_utc_datetime
from app.schemas.event import (
    AddSeatsRequest,
    EventCreateRequest,
    EventResponse,
    EventUpdateRequest,
)
from app.services.booking_service import BookingService
from app.services.event_service import EventService

router = APIRouter(prefix="/events", tags=["events"])


def _normalize_date_bound(value: datetime | date | None, *, end_of_day: bool) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return ensure_utc_datetime(value)
    bound_time = time.max if end_of_day else time.min
    return datetime.combine(value, bound_time, tzinfo=UTC)


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(
    _current_user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """List upcoming events ordered by start date."""
    events = event_service.list_upcoming()
    return [EventResponse.model_validate(e) for e in events]


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = Query(default=None),
    venue: str | None = Query(default=None),
    category: EventCategory | None = Query(default=None),
    date_from: datetime | date | None = Query(default=None),
    date_to: datetime | date | None = Query(default=None),
    min_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
    max_price: Decimal | None = Query(default=None, ge=Decimal("0.00")),
    _current_user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """Search events with optional combinable filters."""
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


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreateRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Create a new event (admin only)."""
    event = event_service.create_event(
        code=payload.code,
        name=payload.name,
        venue=payload.venue,
        category=payload.category.value,
        starts_at=payload.starts_at,
        price=payload.price,
        seats_available=payload.seats_available,
        image_url=payload.image_url,
    )
    return EventResponse.model_validate(event)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdateRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Update an event (admin only)."""
    event = event_service.update_event(
        event_id,
        code=payload.code,
        name=payload.name,
        venue=payload.venue,
        category=payload.category.value,
        starts_at=payload.starts_at,
        price=payload.price,
        seats_available=payload.seats_available,
        image_url=payload.image_url,
    )
    return EventResponse.model_validate(event)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> None:
    """Delete an event if it has no confirmed bookings (admin only)."""
    event_service.delete_event(event_id)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Add seats to an existing event (admin only)."""
    event = event_service.add_seats(event_id, payload.seats)
    return EventResponse.model_validate(event)


@router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_event(
    event_id: int,
    payload: BookEventRequest,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Book one or more tickets for an upcoming event."""
    booking = booking_service.book_tickets(
        user_id=current_user.id,
        event_id=event_id,
        tickets=payload.tickets,
    )
    return BookingResponse.model_validate(booking)

