from datetime import datetime
from decimal import Decimal
from urllib.parse import urlparse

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
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("code", "name", "venue")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Field cannot be blank")
        return stripped

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            return None
        if len(stripped) > 500:
            raise ValueError("Image URL must be at most 500 characters")
        parsed = urlparse(stripped)
        if parsed.scheme.lower() not in {"http", "https"} or not parsed.netloc:
            raise ValueError("Image URL must use http or https scheme")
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
    image_url: str | None = None

