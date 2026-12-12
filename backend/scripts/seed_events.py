import sys
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

# Allow running `python scripts/seed_events.py` from backend/ without PYTHONPATH=.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy.orm import Session  # noqa: E402

from app.core.database import SessionLocal  # noqa: E402
from app.repositories.event_repo import SQLAlchemyEventRepository  # noqa: E402


def _sample_events(now: datetime) -> list[dict]:
    """Return 10 curated upcoming events across all categories with Unsplash posters."""
    return [
        {
            "code": "CON-NEON-26",
            "name": "Neon Horizon Electronic Festival",
            "venue": "Skyline Amphitheatre",
            "category": "concert",
            "starts_at": now + timedelta(days=3, hours=19),
            "price": Decimal("79.00"),
            "seats_available": 180,
            "image_url": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CON-SUNSET-26",
            "name": "Sunset Acoustic Sessions",
            "venue": "Harborfront Pavilion",
            "category": "concert",
            "starts_at": now + timedelta(days=7, hours=18),
            "price": Decimal("54.00"),
            "seats_available": 14,
            "image_url": "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CON-PULSE-26",
            "name": "Midnight Synth & Indie Live",
            "venue": "Metro Dome Arena",
            "category": "concert",
            "starts_at": now + timedelta(days=12, hours=20),
            "price": Decimal("65.00"),
            "seats_available": 95,
            "image_url": "https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CONF-AI-26",
            "name": "FutureStack AI & Cloud Summit",
            "venue": "Grand Convention Hall",
            "category": "conference",
            "starts_at": now + timedelta(days=5, hours=9),
            "price": Decimal("149.00"),
            "seats_available": 240,
            "image_url": "https://images.unsplash.com/photo-1534685785745-60a2cea0ec34?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CONF-DEV-26",
            "name": "Design & Systems Engineering Forum",
            "venue": "Civic Innovation Center",
            "category": "conference",
            "starts_at": now + timedelta(days=15, hours=10),
            "price": Decimal("119.00"),
            "seats_available": 80,
            "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-HOOPS-26",
            "name": "Champions Court Finals",
            "venue": "Velocity Indoor Arena",
            "category": "sports",
            "starts_at": now + timedelta(days=4, hours=20),
            "price": Decimal("89.00"),
            "seats_available": 12,
            "image_url": "https://images.unsplash.com/photo-1548186746-17a15552b865?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-DERBY-26",
            "name": "National Floodlight Cup Derby",
            "venue": "United National Stadium",
            "category": "sports",
            "starts_at": now + timedelta(days=9, hours=19),
            "price": Decimal("62.50"),
            "seats_available": 320,
            "image_url": "https://images.unsplash.com/photo-1765924705648-9a0731ac5202?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-NIGHT-26",
            "name": "Premier All-Star Clash",
            "venue": "Olympic Arena",
            "category": "sports",
            "starts_at": now + timedelta(days=18, hours=19),
            "price": Decimal("95.00"),
            "seats_available": 0,
            "image_url": "https://images.unsplash.com/photo-1783464553874-4034f3db7c8d?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "THT-VELVET-26",
            "name": "The Velvet Curtain: Opening Night",
            "venue": "Royal Lyric Theatre",
            "category": "theatre",
            "starts_at": now + timedelta(days=6, hours=19),
            "price": Decimal("58.00"),
            "seats_available": 64,
            "image_url": "https://images.unsplash.com/photo-1773487997562-96a3efdc1b6e?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "THT-NOIR-26",
            "name": "Nocturne Stage Drama",
            "venue": "West End Playhouse",
            "category": "theatre",
            "starts_at": now + timedelta(days=14, hours=20),
            "price": Decimal("45.00"),
            "seats_available": 42,
            "image_url": "https://images.unsplash.com/photo-1764763181427-e7ed6b8b38dc?auto=format&fit=crop&w=1200&q=80",
        },
    ]


def seed_events(db: Session, *, now: datetime | None = None) -> int:
    """Seed sample events idempotently (skipping any existing code). Returns count created."""
    reference = (now or datetime.now(UTC)).replace(minute=0, second=0, microsecond=0)
    repo = SQLAlchemyEventRepository(db)
    created_count = 0
    for item in _sample_events(reference):
        if repo.get_by_code(item["code"]) is not None:
            continue
        repo.create(**item)
        created_count += 1
    return created_count


def main() -> None:
    """CLI entrypoint to seed sample events."""
    with SessionLocal() as db:
        created = seed_events(db)
        print(f"Seeded {created} new event(s).")


if __name__ == "__main__":
    main()

