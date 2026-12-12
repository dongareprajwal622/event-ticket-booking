from datetime import UTC, datetime
from typing import Any


def ensure_strict_int(value: Any) -> int:
    """Accept only genuine Python ints (rejecting bool, float, and str)."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("Value must be a whole integer")
    return value


def ensure_utc_datetime(value: datetime) -> datetime:
    """Normalize datetimes to timezone-aware UTC."""
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)

