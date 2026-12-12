from sqlalchemy.orm import Session

from scripts.seed_events import seed_events


def test_seed_events_creates_all_categories_idempotently(db_session: Session) -> None:
    created_first = seed_events(db_session)
    assert created_first == 10

    created_second = seed_events(db_session)
    assert created_second == 0

