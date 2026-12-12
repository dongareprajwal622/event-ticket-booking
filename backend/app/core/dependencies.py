from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.interfaces import UserRepositoryProtocol
from app.repositories.user_repo import SQLAlchemyUserRepository
from app.services.auth_service import AuthService


def get_user_repository(db: Session = Depends(get_db)) -> UserRepositoryProtocol:
    """Provide a UserRepositoryProtocol backed by SQLAlchemy."""
    return SQLAlchemyUserRepository(db)


def get_auth_service(
    user_repo: UserRepositoryProtocol = Depends(get_user_repository),
) -> AuthService:
    """Provide AuthService wired with its repository abstraction."""
    return AuthService(user_repo)
