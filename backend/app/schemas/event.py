from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.event import EventCategory
from app.schemas.common import StrictNonNegInt, StrictPositiveInt, ensure_utc_datetime


class EventCreateRequest(BaseModel):
    """Payload for creating a new event."""

    code: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: EventCategory
    starts_at: datetime
    price: Decimal = Field(ge=Decimal("0.00"), decimal_places=2)
    seats_available: StrictNonNegInt

    @field_validator("code", "name", "venue")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Field cannot be blank")
        return stripped

    @field_validator("starts_at")
    @classmethod
    def normalize_starts_at(cls, value: datetime) -> datetime:
        return ensure_utc_datetime(value)


EventUpdateRequest = EventCreateRequest


class AddSeatsRequest(BaseModel):
    """Payload for adding seats to an event."""

    seats: StrictPositiveInt


class EventResponse(BaseModel):
    """Public representation of an event."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: EventCategory
    starts_at: datetime
    price: Decimal
    seats_available: int

