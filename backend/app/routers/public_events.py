from fastapi import APIRouter, Depends

from app.core.dependencies import get_event_service
from app.routers.event_queries import (
    EventSearchQuery,
    list_upcoming_response,
    search_events_response,
)
from app.schemas.event import EventResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/public/events", tags=["public-events"])


@router.get("", response_model=list[EventResponse])
def list_public_upcoming_events(
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """List upcoming events publicly without requiring authentication."""
    return list_upcoming_response(event_service)


@router.get("/search", response_model=list[EventResponse])
def search_public_events(
    filters: EventSearchQuery = Depends(),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """Search events publicly with the same optional combinable filters."""
    return search_events_response(event_service, filters)
