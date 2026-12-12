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
            "price": Decimal("2499.00"),
            "seats_available": 180,
            "image_url": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CON-SUNSET-26",
            "name": "Sunset Acoustic Sessions",
            "venue": "Harborfront Pavilion",
            "category": "concert",
            "starts_at": now + timedelta(days=7, hours=18),
            "price": Decimal("999.00"),
            "seats_available": 14,
            "image_url": "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CON-PULSE-26",
            "name": "Midnight Synth & Indie Live",
            "venue": "Metro Dome Arena",
            "category": "concert",
            "starts_at": now + timedelta(days=12, hours=20),
            "price": Decimal("3499.00"),
            "seats_available": 95,
            "image_url": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CONF-AI-26",
            "name": "FutureStack AI & Cloud Summit",
            "venue": "Grand Convention Hall",
            "category": "conference",
            "starts_at": now + timedelta(days=5, hours=9),
            "price": Decimal("4999.00"),
            "seats_available": 240,
            "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "CONF-DEV-26",
            "name": "Design & Systems Engineering Forum",
            "venue": "Civic Innovation Center",
            "category": "conference",
            "starts_at": now + timedelta(days=15, hours=10),
            "price": Decimal("2999.00"),
            "seats_available": 80,
            "image_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-HOOPS-26",
            "name": "Champions Court Finals",
            "venue": "Velocity Indoor Arena",
            "category": "sports",
            "starts_at": now + timedelta(days=4, hours=20),
            "price": Decimal("1799.00"),
            "seats_available": 12,
            "image_url": "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-DERBY-26",
            "name": "National Floodlight Cup Derby",
            "venue": "United National Stadium",
            "category": "sports",
            "starts_at": now + timedelta(days=9, hours=19),
            "price": Decimal("799.00"),
            "seats_available": 320,
            "image_url": "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "SPT-NIGHT-26",
            "name": "Premier All-Star Clash",
            "venue": "Olympic Arena",
            "category": "sports",
            "starts_at": now + timedelta(days=18, hours=19),
            "price": Decimal("2499.00"),
            "seats_available": 0,
            "image_url": "https://images.unsplash.com/photo-1519766304817-4f37bda74a26?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "THT-VELVET-26",
            "name": "The Velvet Curtain: Opening Night",
            "venue": "Royal Lyric Theatre",
            "category": "theatre",
            "starts_at": now + timedelta(days=6, hours=19),
            "price": Decimal("899.00"),
            "seats_available": 64,
            "image_url": "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "code": "THT-NOIR-26",
            "name": "Nocturne Stage Drama",
            "venue": "West End Playhouse",
            "category": "theatre",
            "starts_at": now + timedelta(days=14, hours=20),
            "price": Decimal("499.00"),
            "seats_available": 42,
            "image_url": "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80",
        },
    ]


def seed_events(db: Session, *, now: datetime | None = None) -> int:
    """Seed sample events idempotently and sync price/image_url on existing codes."""
    reference = (now or datetime.now(UTC)).replace(minute=0, second=0, microsecond=0)
    repo = SQLAlchemyEventRepository(db)
    created_count = 0
    for item in _sample_events(reference):
        existing = repo.get_by_code(item["code"])
        if existing is not None:
            changed = False
            if existing.image_url != item["image_url"]:
                existing.image_url = item["image_url"]
                changed = True
            if existing.price != item["price"]:
                existing.price = item["price"]
                changed = True
            if changed:
                db.commit()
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

