from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from app.models.booking import BookingStatus
from app.schemas.common import StrictPositiveInt
from app.schemas.event import EventResponse


class BookEventRequest(BaseModel):
    """Payload for booking tickets for an event."""

    tickets: StrictPositiveInt


class BookingResponse(BaseModel):
    """Public representation of a ticket booking with event summary."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus
    event: EventResponse

