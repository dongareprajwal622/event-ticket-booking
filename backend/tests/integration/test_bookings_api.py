from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from tests.factories import auth_headers_for, create_event, create_user


def test_user_can_book_upcoming_event(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    event = create_event(
        db_session,
        code="BOOK-1",
        price=Decimal("35.00"),
        seats_available=10,
    )

    response = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": 3},
        headers=auth_headers_for(user),
    )

    assert response.status_code == 201
    data = response.json()
    assert data["user_id"] == user.id
    assert data["event_id"] == event.id
    assert data["tickets"] == 3
    assert data["total_price"] == "105.00"
    assert data["status"] == "confirmed"
    assert data["event"]["code"] == "BOOK-1"
    assert data["event"]["seats_available"] == 7


@pytest.mark.parametrize("bad_tickets", [0, -2, 1.5, 2.0, "2", True, False, None])
def test_book_rejects_non_positive_or_non_integer_tickets(
    client: TestClient, db_session: Session, bad_tickets: object
) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="BOOK-VAL", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": bad_tickets},
        headers=auth_headers_for(user),
    )

    assert response.status_code == 422
    assert "detail" in response.json()
    db_session.refresh(event)
    assert event.seats_available == 10


def test_book_rejects_exceeding_available_seats(
    client: TestClient, db_session: Session
) -> None:
    user = create_user(db_session)
    event = create_event(db_session, code="BOOK-CAP", seats_available=2)

    response = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": 3},
        headers=auth_headers_for(user),
    )

    assert response.status_code == 409
    assert "detail" in response.json()
    db_session.refresh(event)
    assert event.seats_available == 2


def test_book_rejects_past_event(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    event = create_event(
        db_session,
        code="BOOK-PAST",
        starts_at=datetime.now(UTC) - timedelta(minutes=5),
        seats_available=10,
    )

    response = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": 1},
        headers=auth_headers_for(user),
    )

    assert response.status_code == 400
    assert "started" in response.json()["detail"].lower()
    db_session.refresh(event)
    assert event.seats_available == 10


def test_book_missing_event_returns_404(client: TestClient, db_session: Session) -> None:
    user = create_user(db_session)
    response = client.post(
        "/api/events/9999/book",
        json={"tickets": 1},
        headers=auth_headers_for(user),
    )
    assert response.status_code == 404


def test_book_requires_authentication(client: TestClient, db_session: Session) -> None:
    event = create_event(db_session, code="BOOK-401")
    response = client.post(f"/api/events/{event.id}/book", json={"tickets": 1})
    assert response.status_code == 401


def test_my_bookings_returns_only_authenticated_users_bookings(
    client: TestClient, db_session: Session
) -> None:
    alice = create_user(db_session, email="alice@example.com")
    bob = create_user(db_session, email="bob@example.com")
    event = create_event(db_session, code="ME-1", seats_available=20)

    alice_headers = auth_headers_for(alice)
    bob_headers = auth_headers_for(bob)
    client.post(f"/api/events/{event.id}/book", json={"tickets": 2}, headers=alice_headers)
    client.post(f"/api/events/{event.id}/book", json={"tickets": 4}, headers=bob_headers)
    client.post(f"/api/events/{event.id}/book", json={"tickets": 1}, headers=alice_headers)

    response = client.get("/api/bookings/me", headers=alice_headers)

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert all(item["user_id"] == alice.id for item in data)
    assert [item["tickets"] for item in data] == [1, 2]
    assert data[0]["event"]["code"] == "ME-1"


def test_my_bookings_requires_auth(client: TestClient) -> None:
    response = client.get("/api/bookings/me")
    assert response.status_code == 401

