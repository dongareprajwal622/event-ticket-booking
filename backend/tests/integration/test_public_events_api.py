from datetime import UTC, datetime, timedelta
from decimal import Decimal

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from tests.factories import auth_headers_for, create_event, create_user


def test_public_events_returns_upcoming_without_token_matching_protected_shape(
    client: TestClient, db_session: Session
) -> None:
    now = datetime.now(UTC)
    past = create_event(db_session, code="PAST-01", starts_at=now - timedelta(days=1))
    later = create_event(
        db_session,
        code="PUB-02",
        name="Later Arena Show",
        venue="Metro Dome",
        category="sports",
        starts_at=now + timedelta(days=5),
        price=Decimal("1200.00"),
        seats_available=50,
    )
    sooner = create_event(
        db_session,
        code="PUB-01",
        name="Sooner Acoustic Set",
        venue="City Hall",
        category="concert",
        starts_at=now + timedelta(days=2),
        price=Decimal("999.00"),
        seats_available=25,
    )

    public_res = client.get("/api/public/events")
    assert public_res.status_code == 200
    public_data = public_res.json()
    assert [ev["code"] for ev in public_data] == [sooner.code, later.code]
    assert past.code not in [ev["code"] for ev in public_data]

    user = create_user(db_session)
    protected_res = client.get("/api/events", headers=auth_headers_for(user))
    assert protected_res.status_code == 200
    assert public_data == protected_res.json()


def test_public_events_search_supports_all_filters_matching_protected_shape(
    client: TestClient, db_session: Session
) -> None:
    now = datetime.now(UTC)
    create_event(
        db_session,
        code="SRCH-CON-1",
        name="Midnight Jazz Festival",
        venue="Harbor Pavilion",
        category="concert",
        starts_at=now + timedelta(days=4),
        price=Decimal("1500.00"),
    )
    create_event(
        db_session,
        code="SRCH-SPT-1",
        name="Midnight Derby Finals",
        venue="National Stadium",
        category="sports",
        starts_at=now + timedelta(days=4),
        price=Decimal("800.00"),
    )

    params = {
        "name": "Midnight",
        "venue": "Harbor",
        "category": "concert",
        "date_from": (now + timedelta(days=1)).date().isoformat(),
        "date_to": (now + timedelta(days=6)).date().isoformat(),
        "min_price": "1000",
        "max_price": "2000",
    }

    public_res = client.get("/api/public/events/search", params=params)
    assert public_res.status_code == 200
    public_data = public_res.json()
    assert len(public_data) == 1
    assert public_data[0]["code"] == "SRCH-CON-1"

    user = create_user(db_session)
    protected_res = client.get(
        "/api/events/search", params=params, headers=auth_headers_for(user)
    )
    assert protected_res.status_code == 200
    assert public_data == protected_res.json()


def test_public_prefix_exposes_no_mutation_or_booking_routes(
    client: TestClient, db_session: Session
) -> None:
    ev = create_event(db_session, code="PUB-LOCK-1")

    assert client.post("/api/public/events", json={}).status_code in (404, 405)
    assert client.put(f"/api/public/events/{ev.id}", json={}).status_code in (404, 405)
    assert client.delete(f"/api/public/events/{ev.id}").status_code in (404, 405)
    assert client.post(f"/api/public/events/{ev.id}/book", json={"tickets": 1}).status_code in (
        404,
        405,
    )
    assert client.get("/api/public/bookings/me").status_code == 404


def test_protected_events_still_require_auth_without_token(client: TestClient) -> None:
    assert client.get("/api/events").status_code == 401
    assert client.get("/api/events/search").status_code == 401
