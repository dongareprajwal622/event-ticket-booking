import sys
from pathlib import Path

# Allow running `python scripts/seed_admin.py` from backend/ without PYTHONPATH=.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy.orm import Session  # noqa: E402

from app.core.config import get_settings  # noqa: E402
from app.core.database import SessionLocal  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.models.user import UserRole  # noqa: E402
from app.repositories.user_repo import SQLAlchemyUserRepository  # noqa: E402


def seed_admin(db: Session, *, email: str, password: str, name: str = "System Admin") -> bool:
    """Create the initial admin user if it does not exist. Returns True when created."""
    normalized_email = email.strip().lower()
    if not normalized_email or not password:
        raise ValueError("ADMIN_EMAIL and ADMIN_PASSWORD must be non-empty")

    repo = SQLAlchemyUserRepository(db)
    existing = repo.get_by_email(normalized_email)
    if existing is not None:
        return False

    repo.create(
        name=name,
        email=normalized_email,
        password_hash=hash_password(password),
        role=UserRole.ADMIN.value,
    )
    return True


def main() -> None:
    """CLI entrypoint reading ADMIN_EMAIL and ADMIN_PASSWORD from environment."""
    settings = get_settings()
    with SessionLocal() as db:
        created = seed_admin(
            db,
            email=settings.ADMIN_EMAIL,
            password=settings.ADMIN_PASSWORD,
        )
        if created:
            print(f"Seeded admin account: {settings.ADMIN_EMAIL.strip().lower()}")
        else:
            print(f"Admin account already exists: {settings.ADMIN_EMAIL.strip().lower()}")


if __name__ == "__main__":
    main()

