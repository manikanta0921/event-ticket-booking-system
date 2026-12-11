import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

import pytest

from app.core.security import hash_password
from app.repositories.user_repository import UserRepository

FUTURE = datetime(2030, 6, 1, 18, 0, tzinfo=timezone.utc)


def _make_admin(db_session):
    email = f"admin-{uuid.uuid4().hex[:8]}@example.com"
    user = UserRepository(db_session).create(email=email, hashed_password=hash_password("password123"), role="admin")
    db_session.commit()
    return user, email


def _make_user(db_session, email=None):
    if email is None:
        email = f"user-{uuid.uuid4().hex[:8]}@example.com"
    user = UserRepository(db_session).create(email=email, hashed_password=hash_password("password123"), role="user")
    db_session.commit()
    return user, email


def _login(client, email):
    resp = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_token(client, db_session):
    _, email = _make_admin(db_session)
    return _login(client, email)


@pytest.fixture
def user_token(client, db_session):
    _, email = _make_user(db_session)
    return _login(client, email)


def _create_event(client, admin_token, code=None, seats=10, price=10.0, dt=None):
    if code is None:
        code = f"E-{uuid.uuid4().hex[:6]}"
    if dt is None:
        dt = FUTURE
    payload = {
        "event_code": code,
        "name": "Event",
        "venue": "Hall",
        "category": "concert",
        "event_datetime": dt.isoformat(),
        "ticket_price": price,
        "available_seats": seats,
    }
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert r.status_code == 201, r.text
    return r.json()


# ---------- BOOK ----------

def test_book_success(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10, price=12.5)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    assert resp.status_code == 201
    data = resp.json()
    assert data["tickets"] == 2
    assert data["total_price"] == 25.0
    assert data["status"] == "confirmed"
    # seats reduced
    ev2 = client.get(f"/api/events/{ev['id']}", headers=_auth(user_token)) if False else None
    # check via list
    lst = client.get("/api/events", headers=_auth(user_token)).json()
    assert next(e for e in lst if e["id"] == ev["id"])["available_seats"] == 8


def test_book_one_ticket(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    assert resp.status_code == 201
    assert resp.json()["tickets"] == 1


def test_book_multiple_tickets(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 3}, headers=_auth(user_token))
    assert resp.status_code == 201
    assert resp.json()["tickets"] == 3


def test_book_zero_rejected(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 0}, headers=_auth(user_token))
    assert resp.status_code == 422


def test_book_negative_rejected(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": -1}, headers=_auth(user_token))
    assert resp.status_code == 422


def test_book_fractional_rejected(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1.5}, headers=_auth(user_token))
    assert resp.status_code == 422


def test_book_missing_rejected(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={}, headers=_auth(user_token))
    assert resp.status_code == 422


def test_book_insufficient_seats(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=2)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 5}, headers=_auth(user_token))
    assert resp.status_code == 409
    # seats unchanged
    lst = client.get("/api/events", headers=_auth(user_token)).json()
    assert next(e for e in lst if e["id"] == ev["id"])["available_seats"] == 2


def test_book_past_event_rejected(client, admin_token, user_token):
    past = datetime(2020, 1, 1, tzinfo=timezone.utc)
    ev = _create_event(client, admin_token, seats=10, dt=past)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    assert resp.status_code == 409


def test_book_nonexistent_event_404(client, user_token):
    resp = client.post("/api/events/999999/book", json={"tickets": 1}, headers=_auth(user_token))
    assert resp.status_code == 404


def test_book_unauthenticated_rejected(client, admin_token):
    ev = _create_event(client, admin_token, seats=10)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1})
    assert resp.status_code == 401


def test_book_record_stored(client, admin_token, user_token, db_session):
    ev = _create_event(client, admin_token, seats=10, price=10.0)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    assert resp.status_code == 201
    bid = resp.json()["id"]
    # retrieve via /me
    me = client.get("/api/bookings/me", headers=_auth(user_token)).json()
    assert any(b["id"] == bid for b in me)


def test_book_total_price(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10, price=7.25)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 4}, headers=_auth(user_token))
    assert resp.status_code == 201
    assert resp.json()["total_price"] == 29.0


def test_book_price_snapshot_preserved(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10, price=10.0)
    resp = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    bid = resp.json()["id"]
    # change price via admin update
    client.put(f"/api/events/{ev['id']}", json={"ticket_price": 99.0}, headers=_auth(admin_token))
    me = client.get("/api/bookings/me", headers=_auth(user_token)).json()
    b = next(x for x in me if x["id"] == bid)
    assert b["total_price"] == 20.0


def test_book_failed_does_not_change_seats(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=2)
    client.post(f"/api/events/{ev['id']}/book", json={"tickets": 5}, headers=_auth(user_token))
    lst = client.get("/api/events", headers=_auth(user_token)).json()
    assert next(e for e in lst if e["id"] == ev["id"])["available_seats"] == 2


# ---------- ADD SEATS ----------

def test_add_seats_admin(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 50}, headers=_auth(admin_token))
    assert resp.status_code == 200
    assert resp.json()["available_seats"] == 55


def test_add_seats_normal_user_denied(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 5}, headers=_auth(user_token))
    assert resp.status_code == 403


def test_add_seats_unauthenticated(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 5})
    assert resp.status_code == 401


def test_add_seats_nonexistent_404(client, admin_token):
    resp = client.post("/api/events/999999/add-seats", json={"seats": 5}, headers=_auth(admin_token))
    assert resp.status_code == 404


def test_add_seats_zero_rejected(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 0}, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_add_seats_negative_rejected(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": -1}, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_add_seats_fractional_rejected(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 1.5}, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_add_seats_increases(client, admin_token):
    ev = _create_event(client, admin_token, seats=5)
    client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 3}, headers=_auth(admin_token))
    resp = client.post(f"/api/events/{ev['id']}/add-seats", json={"seats": 2}, headers=_auth(admin_token))
    assert resp.json()["available_seats"] == 10


# ---------- MY BOOKINGS ----------

def test_my_bookings_returns_own(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    resp = client.get("/api/bookings/me", headers=_auth(user_token))
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert all("event" in b for b in data)


def test_my_bookings_empty(client, db_session):
    _, email = _make_user(db_session)
    tok = _login(client, email)
    resp = client.get("/api/bookings/me", headers=_auth(tok))
    assert resp.status_code == 200
    assert resp.json() == []


def test_my_bookings_no_cross_user(client, admin_token, db_session):
    # user A books
    _, email_a = _make_user(db_session)
    tok_a = _login(client, email_a)
    ev = _create_event(client, admin_token, seats=10)
    client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(tok_a))
    # user B
    _, email_b = _make_user(db_session)
    tok_b = _login(client, email_b)
    resp = client.get("/api/bookings/me", headers=_auth(tok_b))
    assert resp.status_code == 200
    assert resp.json() == []


def test_my_bookings_status(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    me = client.get("/api/bookings/me", headers=_auth(user_token)).json()
    assert me[0]["status"] == "confirmed"


# ---------- CANCEL ----------

def test_cancel_owner_success(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    bid = br.json()["id"]
    resp = client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    assert resp.status_code == 200
    assert resp.json()["status"] == "cancelled"


def test_cancel_another_user_denied(client, admin_token, db_session):
    _, email_a = _make_user(db_session)
    tok_a = _login(client, email_a)
    _, email_b = _make_user(db_session)
    tok_b = _login(client, email_b)
    ev = None
    # need admin; create admin
    _, aemail = _make_admin(db_session)
    atok = _login(client, aemail)
    ev = _create_event(client, atok, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(tok_a))
    bid = br.json()["id"]
    resp = client.post(f"/api/bookings/{bid}/cancel", headers=_auth(tok_b))
    assert resp.status_code == 403


def test_cancel_unauthenticated(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    bid = br.json()["id"]
    resp = client.post(f"/api/bookings/{bid}/cancel")
    assert resp.status_code == 401


def test_cancel_nonexistent_404(client, user_token):
    resp = client.post("/api/bookings/999999/cancel", headers=_auth(user_token))
    assert resp.status_code == 404


def test_cancel_past_event_rejected(client, admin_token, user_token):
    past = datetime(2020, 1, 1, tzinfo=timezone.utc)
    ev = _create_event(client, admin_token, seats=10, dt=past)
    # can't book past event; create booking directly? Instead test cancel on a booking whose event is past.
    # Create future event, book, then manipulate? Simpler: create event with future, book, then update event_datetime to past via admin, then cancel.
    ev2 = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev2['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    bid = br.json()["id"]
    # move event to past
    client.put(f"/api/events/{ev2['id']}", json={"event_datetime": past.isoformat()}, headers=_auth(admin_token))
    resp = client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    assert resp.status_code == 409


def test_cancel_already_cancelled(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    bid = br.json()["id"]
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    resp = client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    assert resp.status_code == 409


def test_cancel_restores_seats(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 3}, headers=_auth(user_token))
    bid = br.json()["id"]
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    lst = client.get("/api/events", headers=_auth(user_token)).json()
    assert next(e for e in lst if e["id"] == ev["id"])["available_seats"] == 10


def test_cancel_record_not_deleted(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 1}, headers=_auth(user_token))
    bid = br.json()["id"]
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    me = client.get("/api/bookings/me", headers=_auth(user_token)).json()
    b = next(x for x in me if x["id"] == bid)
    assert b["status"] == "cancelled"


def test_cancel_price_unchanged(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10, price=10.0)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 2}, headers=_auth(user_token))
    bid = br.json()["id"]
    assert br.json()["total_price"] == 20.0
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    me = client.get("/api/bookings/me", headers=_auth(user_token)).json()
    b = next(x for x in me if x["id"] == bid)
    assert b["total_price"] == 20.0


def test_double_cancel_no_double_restore(client, admin_token, user_token):
    ev = _create_event(client, admin_token, seats=10)
    br = client.post(f"/api/events/{ev['id']}/book", json={"tickets": 3}, headers=_auth(user_token))
    bid = br.json()["id"]
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    client.post(f"/api/bookings/{bid}/cancel", headers=_auth(user_token))
    lst = client.get("/api/events", headers=_auth(user_token)).json()
    assert next(e for e in lst if e["id"] == ev["id"])["available_seats"] == 10


# concurrency test (best-effort)
def test_concurrent_booking_no_oversell(client, admin_token, db_session):
    ev = _create_event(client, admin_token, seats=1, price=10.0)
    eid = ev["id"]
    # two users
    _, ea = _make_user(db_session)
    _, eb = _make_user(db_session)
    ta = _login(client, ea)
    tb = _login(client, eb)
    import threading

    results = []

    def worker(tok):
        r = client.post(f"/api/events/{eid}/book", json={"tickets": 1}, headers=_auth(tok))
        results.append(r.status_code)

    t1 = threading.Thread(target=worker, args=(ta,))
    t2 = threading.Thread(target=worker, args=(tb,))
    t1.start(); t2.start()
    t1.join(); t2.join()
    # exactly one success
    assert results.count(201) == 1
    assert results.count(409) == 1
    lst = client.get("/api/events", headers=_auth(ta)).json()
    assert next(e for e in lst if e["id"] == eid)["available_seats"] == 0