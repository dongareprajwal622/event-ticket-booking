from datetime import datetime
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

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
    ) -> Event:
        event = Event(
            code=code.strip(),
            name=name.strip(),
            venue=venue.strip(),
            category=category,
            starts_at=starts_at,
            price=price,
            seats_available=seats_available,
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

