from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus
from tests.factories import (
    auth_headers_for,
    create_admin,
    create_event,
    create_user,
    event_payload,
)


def test_admin_can_create_event(client: TestClient, db_session: Session) -> None:
    admin = create_admin(db_session)
    payload = event_payload(code="JAZZ-2026", category="concert")

    response = client.post("/api/events", json=payload, headers=auth_headers_for(admin))

    assert response.status_code == 201
    data = response.json()
    assert data["code"] == "JAZZ-2026"
    assert data["category"] == "concert"
    assert data["seats_available"] == 100
    assert data["price"] == "99.50"


def test_create_event_duplicate_code_returns_409(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    headers = auth_headers_for(admin)
    payload = event_payload(code="DUP-01")

    first = client.post("/api/events", json=payload, headers=headers)
    assert first.status_code == 201

    second = client.post("/api/events", json=payload, headers=headers)
    assert second.status_code == 409
    assert "DUP-01" in second.json()["detail"]


def test_non_admin_cannot_create_event(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    response = client.post("/api/events", json=event_payload(), headers=auth_headers_for(user))

    assert response.status_code == 403
    assert "detail" in response.json()


def test_unauthenticated_cannot_create_event(client: TestClient) -> None:
    response = client.post("/api/events", json=event_payload())

    assert response.status_code == 401
    assert "detail" in response.json()


def test_create_event_invalid_fields_returns_422(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    bad_payload = event_payload(category="invalid-cat", price="-10", seats_available=-1)

    response = client.post("/api/events", json=bad_payload, headers=auth_headers_for(admin))

    assert response.status_code == 422
    assert "detail" in response.json()


def test_list_events_requires_auth(client: TestClient) -> None:
    response = client.get("/api/events")
    assert response.status_code == 401


def test_list_events_returns_upcoming_ordered_by_date(
    client: TestClient, db_session: Session
) -> None:
    user = create_user(db_session)
    now = datetime.now(UTC)
    create_event(db_session, code="PAST", starts_at=now - timedelta(days=1))
    create_event(db_session, code="FAR", starts_at=now + timedelta(days=10))
    create_event(db_session, code="NEAR", starts_at=now + timedelta(days=2))

    response = client.get("/api/events", headers=auth_headers_for(user))

    assert response.status_code == 200
    codes = [item["code"] for item in response.json()]
    assert codes == ["NEAR", "FAR"]


def test_search_events_with_combinable_filters(
    client: TestClient, db_session: Session
) -> None:
    user = create_user(db_session)
    now = datetime.now(UTC)
    create_event(
        db_session,
        code="MATCH-1",
        name="Summer Rock Fest",
        venue="Grand Stadium",
        category="concert",
        starts_at=now + timedelta(days=5),
        price=Decimal("75.00"),
    )
    create_event(
        db_session,
        code="PRICE-OUT",
        name="VIP Rock Fest",
        venue="Grand Stadium",
        category="concert",
        starts_at=now + timedelta(days=6),
        price=Decimal("250.00"),
    )
    create_event(
        db_session,
        code="CAT-OUT",
        name="Rock Climbing Finals",
        venue="Grand Stadium",
        category="sports",
        starts_at=now + timedelta(days=5),
        price=Decimal("75.00"),
    )

    response = client.get(
        "/api/events/search",
        params={
            "name": "rock",
            "venue": "stadium",
            "category": "concert",
            "date_from": (now + timedelta(days=4)).isoformat(),
            "date_to": (now + timedelta(days=7)).isoformat(),
            "min_price": "50",
            "max_price": "100",
        },
        headers=auth_headers_for(user),
    )

    assert response.status_code == 200
    data = response.json()
    assert [item["code"] for item in data] == ["MATCH-1"]


def test_search_events_without_filters_returns_all_ordered(
    client: TestClient, db_session: Session
) -> None:
    user = create_user(db_session)
    now = datetime.now(UTC)
    create_event(db_session, code="E2", starts_at=now + timedelta(days=4))
    create_event(db_session, code="E1", starts_at=now + timedelta(days=2))

    response = client.get("/api/events/search", headers=auth_headers_for(user))

    assert response.status_code == 200
    assert [item["code"] for item in response.json()] == ["E1", "E2"]


def test_admin_can_update_event_with_own_code(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    event = create_event(db_session, code="UPD-01", name="Original")
    payload = event_payload(code="UPD-01", name="Updated Name", seats_available=250)

    response = client.put(
        f"/api/events/{event.id}",
        json=payload,
        headers=auth_headers_for(admin),
    )

    assert response.status_code == 200
    data = response.json()
    assert data["code"] == "UPD-01"
    assert data["name"] == "Updated Name"
    assert data["seats_available"] == 250


def test_update_event_duplicate_code_returns_409(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    create_event(db_session, code="TAKEN")
    other = create_event(db_session, code="MINE")

    response = client.put(
        f"/api/events/{other.id}",
        json=event_payload(code="TAKEN"),
        headers=auth_headers_for(admin),
    )

    assert response.status_code == 409
    assert "TAKEN" in response.json()["detail"]


def test_update_missing_event_returns_404(client: TestClient, db_session: Session) -> None:
    admin = create_admin(db_session)
    response = client.put(
        "/api/events/9999",
        json=event_payload(code="X"),
        headers=auth_headers_for(admin),
    )

    assert response.status_code == 404
    assert "detail" in response.json()


def test_non_admin_cannot_update_event(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="LOCKED")
    response = client.put(
        f"/api/events/{event.id}",
        json=event_payload(code="LOCKED"),
        headers=auth_headers_for(user),
    )

    assert response.status_code == 403


def test_admin_can_delete_event_without_confirmed_bookings(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    user = create_user(db_session)
    event = create_event(db_session, code="DEL-OK")
    cancelled_booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=2,
        total_price=Decimal("100.00"),
        booked_at=datetime.now(UTC),
        status=BookingStatus.CANCELLED.value,
    )
    db_session.add(cancelled_booking)
    db_session.commit()

    response = client.delete(f"/api/events/{event.id}", headers=auth_headers_for(admin))

    assert response.status_code == 204
    assert client.get("/api/events", headers=auth_headers_for(admin)).json() == []


def test_delete_event_with_confirmed_booking_returns_409(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    user = create_user(db_session)
    event = create_event(db_session, code="DEL-BLOCK")
    confirmed_booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=1,
        total_price=Decimal("50.00"),
        booked_at=datetime.now(UTC),
        status=BookingStatus.CONFIRMED.value,
    )
    db_session.add(confirmed_booking)
    db_session.commit()

    response = client.delete(f"/api/events/{event.id}", headers=auth_headers_for(admin))

    assert response.status_code == 409
    assert "confirmed" in response.json()["detail"].lower()


def test_delete_missing_event_returns_404(client: TestClient, db_session: Session) -> None:
    admin = create_admin(db_session)
    response = client.delete("/api/events/9999", headers=auth_headers_for(admin))
    assert response.status_code == 404


def test_non_admin_cannot_delete_event(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="DEL-403")
    response = client.delete(f"/api/events/{event.id}", headers=auth_headers_for(user))
    assert response.status_code == 403


def test_admin_can_add_seats(client: TestClient, db_session: Session) -> None:
    admin = create_admin(db_session)
    event = create_event(db_session, code="ADD-SEAT", seats_available=20)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        json={"seats": 15},
        headers=auth_headers_for(admin),
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 35


@pytest.mark.parametrize("bad_seats", [0, -5, 1.5, 5.0, "5", True, False, None])
def test_add_seats_rejects_invalid_values(
    client: TestClient, db_session: Session, bad_seats: object
) -> None:
    admin = create_admin(db_session)
    event = create_event(db_session, code="BAD-SEAT", seats_available=20)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        json={"seats": bad_seats},
        headers=auth_headers_for(admin),
    )

    assert response.status_code == 422
    assert "detail" in response.json()


def test_non_admin_cannot_add_seats(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="SEAT-403")
    response = client.post(
        f"/api/events/{event.id}/add-seats",
        json={"seats": 5},
        headers=auth_headers_for(user),
    )
    assert response.status_code == 403


def test_add_seats_missing_event_returns_404(client: TestClient, db_session: Session) -> None:
    admin = create_admin(db_session)
    response = client.post(
        "/api/events/9999/add-seats",
        json={"seats": 5},
        headers=auth_headers_for(admin),
    )
    assert response.status_code == 404


def test_create_and_update_event_with_valid_image_url(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    headers = auth_headers_for(admin)
    img_url = "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200"

    create_res = client.post(
        "/api/events",
        json=event_payload(code="IMG-CREATE", image_url=img_url),
        headers=headers,
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["image_url"] == img_url

    new_url = "http://example.com/poster.jpg"
    update_res = client.put(
        f"/api/events/{created['id']}",
        json=event_payload(code="IMG-CREATE", image_url=new_url),
        headers=headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["image_url"] == new_url


def test_create_event_allows_null_or_blank_image_url(
    client: TestClient, db_session: Session
) -> None:
    admin = create_admin(db_session)
    headers = auth_headers_for(admin)

    res_null = client.post(
        "/api/events",
        json=event_payload(code="IMG-NULL", image_url=None),
        headers=headers,
    )
    assert res_null.status_code == 201
    assert res_null.json()["image_url"] is None

    res_blank = client.post(
        "/api/events",
        json=event_payload(code="IMG-BLANK", image_url="   "),
        headers=headers,
    )
    assert res_blank.status_code == 201
    assert res_blank.json()["image_url"] is None


@pytest.mark.parametrize(
    "bad_url",
    [
        "ftp://example.com/poster.png",
        "javascript:alert(1)",
        "not-a-url",
        "https://example.com/" + "a" * 490,
    ],
)
def test_create_event_rejects_invalid_image_url(
    client: TestClient, db_session: Session, bad_url: str
) -> None:
    admin = create_admin(db_session)
    response = client.post(
        "/api/events",
        json=event_payload(code="IMG-BAD", image_url=bad_url),
        headers=auth_headers_for(admin),
    )
    assert response.status_code == 422
    assert "detail" in response.json()

