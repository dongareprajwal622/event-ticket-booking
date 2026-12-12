from datetime import datetime
from decimal import Decimal

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus
from app.models.event import Event


class SQLAlchemyEventRepository:
    """SQLAlchemy implementation of EventRepositoryProtocol."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, event_id: int) -> Event | None:
        return self._db.get(Event, event_id)

    def get_by_code(self, code: str) -> Event | None:
        stmt = select(Event).where(Event.code == code.strip())
        return self._db.scalar(stmt)

    def create(
        self,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> Event:
        event = Event(
            code=code.strip(),
            name=name.strip(),
            venue=venue.strip(),
            category=category,
            starts_at=starts_at,
            price=price,
            seats_available=seats_available,
            image_url=image_url,
        )
        self._db.add(event)
        self._db.commit()
        self._db.refresh(event)
        return event

    def list_upcoming(self, *, now: datetime) -> list[Event]:
        stmt = (
            select(Event)
            .where(Event.starts_at > now)
            .order_by(Event.starts_at.asc(), Event.id.asc())
        )
        return list(self._db.scalars(stmt).all())

    def search(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        stmt = select(Event)
        if name and name.strip():
            stmt = stmt.where(Event.name.ilike(f"%{name.strip()}%"))
        if venue and venue.strip():
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category:
            stmt = stmt.where(Event.category == category)
        if date_from is not None:
            stmt = stmt.where(Event.starts_at >= date_from)
        if date_to is not None:
            stmt = stmt.where(Event.starts_at <= date_to)
        if min_price is not None:
            stmt = stmt.where(Event.price >= min_price)
        if max_price is not None:
            stmt = stmt.where(Event.price <= max_price)

        stmt = stmt.order_by(Event.starts_at.asc(), Event.id.asc())
        return list(self._db.scalars(stmt).all())

    def update(
        self,
        event: Event,
        *,
        code: str,
        name: str,
        venue: str,
        category: str,
        starts_at: datetime,
        price: Decimal,
        seats_available: int,
        image_url: str | None = None,
    ) -> Event:
        event.code = code.strip()
        event.name = name.strip()
        event.venue = venue.strip()
        event.category = category
        event.starts_at = starts_at
        event.price = price
        event.seats_available = seats_available
        event.image_url = image_url
        self._db.commit()
        self._db.refresh(event)
        return event

    def has_confirmed_bookings(self, event_id: int) -> bool:
        stmt = (
            select(Booking.id)
            .where(Booking.event_id == event_id, Booking.status == BookingStatus.CONFIRMED.value)
            .limit(1)
        )
        return self._db.scalar(stmt) is not None

    def delete(self, event: Event) -> None:
        self._db.delete(event)
        self._db.commit()

    def add_seats(self, event_id: int, seats: int) -> Event | None:
        stmt = (
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + seats)
        )
        result = self._db.execute(stmt)
        if result.rowcount == 0:
            self._db.rollback()
            return None
        self._db.commit()
        self._db.expire_all()
        return self.get_by_id(event_id)

