from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from sqlalchemy.orm import Session, sessionmaker

from app.core.exceptions import ConflictError
from app.repositories.booking_repo import SQLAlchemyBookingRepository
from app.services.booking_service import BookingService
from tests.factories import create_event, create_user


def test_concurrent_bookings_never_oversell_seats(
    db_session: Session,
    db_session_factory: sessionmaker[Session],
) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="RACE-BOOK", seats_available=5)
    event_id = event.id
    user_id = user.id

    num_threads = 10
    barrier = Barrier(num_threads)

    def attempt_book() -> str:
        barrier.wait()
        with db_session_factory() as session:
            service = BookingService(SQLAlchemyBookingRepository(session))
            try:
                service.book_tickets(user_id=user_id, event_id=event_id, tickets=1)
                return "ok"
            except ConflictError:
                return "conflict"

    with ThreadPoolExecutor(max_workers=num_threads) as pool:
        outcomes = list(pool.map(lambda _: attempt_book(), range(num_threads)))

    assert outcomes.count("ok") == 5
    assert outcomes.count("conflict") == 5

    db_session.expire_all()
    refreshed = db_session.get(type(event), event_id)
    assert refreshed is not None
    assert refreshed.seats_available == 0


def test_concurrent_cancellations_never_double_restore_seats(
    db_session: Session,
    db_session_factory: sessionmaker[Session],
) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="RACE-CANCEL", seats_available=10)
    booking_service = BookingService(SQLAlchemyBookingRepository(db_session))
    booking = booking_service.book_tickets(user_id=user.id, event_id=event.id, tickets=4)
    booking_id = booking.id
    event_id = event.id
    user_id = user.id

    num_threads = 6
    barrier = Barrier(num_threads)

    def attempt_cancel() -> str:
        barrier.wait()
        with db_session_factory() as session:
            service = BookingService(SQLAlchemyBookingRepository(session))
            try:
                service.cancel_booking(booking_id=booking_id, user_id=user_id)
                return "ok"
            except ConflictError:
                return "conflict"

    with ThreadPoolExecutor(max_workers=num_threads) as pool:
        outcomes = list(pool.map(lambda _: attempt_cancel(), range(num_threads)))

    assert outcomes.count("ok") == 1
    assert outcomes.count("conflict") == 5

    db_session.expire_all()
    refreshed = db_session.get(type(event), event_id)
    assert refreshed is not None
    assert refreshed.seats_available == 10

