from datetime import datetime, timezone
from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.base import Base
from app.models.user import User
from app.models.event import Event
from app.models.booking import Booking


def test_database_connection(db_session: Session):
    result = db_session.execute(__import__("sqlalchemy").text("SELECT 1")).scalar()
    assert result == 1


def test_tables_created(test_engine):
    tables = set(Base.metadata.tables.keys())
    assert {"users", "events", "bookings"}.issubset(tables)


def test_create_user(db_session: Session):
    user = User(email="alice@example.com", hashed_password="hashed", role="user")
    db_session.add(user)
    db_session.flush()
    assert user.id is not None
    assert user.email == "alice@example.com"
    assert user.role == "user"


def test_user_email_unique(db_session: Session):
    db_session.add(User(email="dup@example.com", hashed_password="h1", role="user"))
    db_session.flush()
    db_session.add(User(email="dup@example.com", hashed_password="h2", role="user"))
    with pytest.raises(IntegrityError):
        db_session.flush()


def test_create_event(db_session: Session):
    event = Event(
        event_code="EVT-001",
        name="Concert",
        venue="Hall A",
        category="concert",
        event_datetime=datetime(2030, 1, 1, 18, 0, tzinfo=timezone.utc),
        ticket_price=Decimal("25.50"),
        available_seats=100,
    )
    db_session.add(event)
    db_session.flush()
    assert event.id is not None
    assert event.event_code == "EVT-001"


def test_event_code_unique(db_session: Session):
    db_session.add(Event(
        event_code="DUP", name="A", venue="V", category="concert",
        event_datetime=datetime(2030, 1, 1, tzinfo=timezone.utc),
        ticket_price=Decimal("10.00"), available_seats=5,
    ))
    db_session.flush()
    db_session.add(Event(
        event_code="DUP", name="B", venue="V2", category="sports",
        event_datetime=datetime(2030, 2, 1, tzinfo=timezone.utc),
        ticket_price=Decimal("20.00"), available_seats=5,
    ))
    with pytest.raises(IntegrityError):
        db_session.flush()


def test_booking_relationships(db_session: Session):
    user = User(email="bob@example.com", hashed_password="h", role="user")
    event = Event(
        event_code="EVT-002", name="Show", venue="Theatre", category="theatre",
        event_datetime=datetime(2030, 3, 1, 19, 0, tzinfo=timezone.utc),
        ticket_price=Decimal("50.00"), available_seats=10,
    )
    db_session.add_all([user, event])
    db_session.flush()

    booking = Booking(
        user_id=user.id, event_id=event.id, tickets=2,
        total_price=Decimal("100.00"), status="confirmed",
    )
    db_session.add(booking)
    db_session.flush()

    assert booking.user is user
    assert booking.event is event
    assert user.bookings == [booking]
    assert event.bookings == [booking]


def test_foreign_key_user(db_session: Session):
    event = Event(
        event_code="EVT-FK", name="FK", venue="V", category="conference",
        event_datetime=datetime(2030, 4, 1, tzinfo=timezone.utc),
        ticket_price=Decimal("1.00"), available_seats=1,
    )
    db_session.add(event)
    db_session.flush()
    booking = Booking(user_id=999999, event_id=event.id, tickets=1, total_price=Decimal("1.00"))
    db_session.add(booking)
    with pytest.raises(IntegrityError):
        db_session.flush()


def test_health_endpoint(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert "status" in data
    assert data["database"] == "connected"
