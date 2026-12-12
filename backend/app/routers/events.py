from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_event_service, require_admin
from app.models.user import User
from app.schemas.event import EventCreateRequest, EventResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/events", tags=["events"])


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
    )
    return EventResponse.model_validate(event)
