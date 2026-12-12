from datetime import UTC, datetime
from decimal import Decimal

from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.models.booking import Booking
from app.repositories.interfaces import BookingRepositoryProtocol


class BookingService:
    """Business logic for booking tickets and managing user bookings."""

    def __init__(self, booking_repo: BookingRepositoryProtocol) -> None:
        self._booking_repo = booking_repo

    def book_tickets(
        self,
        *,
        user_id: int,
        event_id: int,
        tickets: int,
        now: datetime | None = None,
    ) -> Booking:
        """Book tickets for an upcoming event, decrementing seats atomically."""
        reference_time = now or datetime.now(UTC)
        event = self._booking_repo.get_event(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        if event.starts_at <= reference_time:
            raise BadRequestError("Cannot book tickets for an event that has already started")

        if event.seats_available < tickets:
            raise ConflictError("Not enough seats available for this event")

        total_price = (event.price * tickets).quantize(Decimal("0.01"))
        booking = self._booking_repo.create_booking_atomic(
            user_id=user_id,
            event=event,
            tickets=tickets,
            total_price=total_price,
            booked_at=reference_time,
        )
        if booking is None:
            raise ConflictError("Not enough seats available for this event")

        return booking

    def list_my_bookings(self, *, user_id: int) -> list[Booking]:
        """Return bookings belonging to the given user ordered newest first."""
        return self._booking_repo.list_by_user(user_id)

