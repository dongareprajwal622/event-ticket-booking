from datetime import datetime
from decimal import Decimal

from sqlalchemy import select, text, update
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking, BookingStatus
from app.models.event import Event


class SQLAlchemyBookingRepository:
    """SQLAlchemy implementation of BookingRepositoryProtocol with atomic seat locking."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def _begin_sqlite_write_tx(self) -> None:
        """Upgrade cleanly to a SQLite IMMEDIATE transaction to serialize concurrent writers."""
        bind = self._db.get_bind()
        if bind.dialect.name == "sqlite":
            if self._db.in_transaction():
                self._db.rollback()
            self._db.execute(text("BEGIN IMMEDIATE"))

    def get_event(self, event_id: int) -> Event | None:
        return self._db.get(Event, event_id)

    def create_booking_atomic(
        self,
        *,
        user_id: int,
        event: Event,
        tickets: int,
        total_price: Decimal,
        booked_at: datetime,
    ) -> Booking | None:
        event_id = event.id
        self._begin_sqlite_write_tx()

        stmt = (
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
        )
        result = self._db.execute(stmt)
        if result.rowcount == 0:
            self._db.rollback()
            return None

        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=total_price,
            booked_at=booked_at,
            status=BookingStatus.CONFIRMED.value,
        )
        self._db.add(booking)
        self._db.commit()
        self._db.expire_all()

        loaded = self._db.scalar(
            select(Booking).options(joinedload(Booking.event)).where(Booking.id == booking.id)
        )
        return loaded

    def list_by_user(self, user_id: int) -> list[Booking]:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self._db.scalars(stmt).all())

    def get_by_id(self, booking_id: int) -> Booking | None:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.id == booking_id)
        )
        return self._db.scalar(stmt)

    def cancel_booking_atomic(self, booking_id: int) -> Booking | None:
        self._begin_sqlite_write_tx()
        booking = self.get_by_id(booking_id)
        if booking is None:
            self._db.rollback()
            return None

        event_id = booking.event_id
        tickets = booking.tickets

        cancel_stmt = (
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == BookingStatus.CONFIRMED.value)
            .values(status=BookingStatus.CANCELLED.value)
        )
        result = self._db.execute(cancel_stmt)
        if result.rowcount == 0:
            self._db.rollback()
            return None

        restore_stmt = (
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + tickets)
        )
        self._db.execute(restore_stmt)
        self._db.commit()
        self._db.expire_all()
        return self.get_by_id(booking_id)

