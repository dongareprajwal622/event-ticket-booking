from datetime import UTC, datetime
from typing import Annotated, Any

from pydantic import BeforeValidator, Field


def ensure_strict_int(value: Any) -> int:
    """Accept only genuine Python ints (rejecting bool, float, and str)."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("Value must be a whole integer")
    return value


StrictNonNegInt = Annotated[int, BeforeValidator(ensure_strict_int), Field(ge=0)]
StrictPositiveInt = Annotated[int, BeforeValidator(ensure_strict_int), Field(ge=1)]


def ensure_utc_datetime(value: datetime) -> datetime:
    """Normalize datetimes to timezone-aware UTC."""
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)

