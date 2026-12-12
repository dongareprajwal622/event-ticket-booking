from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


class SQLAlchemyUserRepository:
    """SQLAlchemy implementation of UserRepositoryProtocol."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, user_id: int) -> User | None:
        return self._db.get(User, user_id)

    def get_by_email(self, email: str) -> User | None:
        stmt = select(User).where(User.email == email.strip().lower())
        return self._db.scalar(stmt)

    def create(self, *, name: str, email: str, password_hash: str, role: str) -> User:
        user = User(
            name=name,
            email=email.strip().lower(),
            password_hash=password_hash,
            role=role,
        )
        self._db.add(user)
        self._db.commit()
        self._db.refresh(user)
        return user

