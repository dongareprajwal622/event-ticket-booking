from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.models.user import UserRole
from app.repositories.user_repo import SQLAlchemyUserRepository
from scripts.seed_admin import seed_admin


def test_seed_admin_creates_admin_idempotently(db_session: Session) -> None:
    created = seed_admin(
        db_session,
        email="Admin@Example.com",
        password="AdminPassword123!",
    )
    assert created is True

    repo = SQLAlchemyUserRepository(db_session)
    admin = repo.get_by_email("admin@example.com")
    assert admin is not None
    assert admin.role == UserRole.ADMIN.value
    assert verify_password("AdminPassword123!", admin.password_hash) is True

    created_again = seed_admin(
        db_session,
        email="admin@example.com",
        password="AdminPassword123!",
    )
    assert created_again is False

