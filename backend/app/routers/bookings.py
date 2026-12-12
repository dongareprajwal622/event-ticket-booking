from fastapi import APIRouter, Depends

from app.core.dependencies import get_booking_service, get_current_user
from app.models.user import User
from app.schemas.booking import BookingResponse
from app.services.booking_service import BookingService

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.get("/me", response_model=list[BookingResponse])
def list_my_bookings(
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> list[BookingResponse]:
    """List bookings owned by the authenticated user."""
    bookings = booking_service.list_my_bookings(user_id=current_user.id)
    return [BookingResponse.model_validate(b) for b in bookings]


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Cancel a confirmed booking owned by the authenticated user."""
    booking = booking_service.cancel_booking(booking_id=booking_id, user_id=current_user.id)
    return BookingResponse.model_validate(booking)

