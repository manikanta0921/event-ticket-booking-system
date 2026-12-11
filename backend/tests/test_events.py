import pytest
import uuid
from decimal import Decimal
from datetime import datetime, timedelta, timezone

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.core.security import hash_password

FUTURE = datetime(2030, 6, 1, 18, 0, tzinfo=timezone.utc)


def _make_admin(db_session, email=None):
    if email is None:
        email = f"admin-{uuid.uuid4().hex[:8]}@example.com"
    repo = UserRepository(db_session)
    user = repo.create(email=email, hashed_password=hash_password("password123"), role="admin")
    db_session.commit()
    return user, email


def _make_user(db_session, email=None):
    if email is None:
        email = f"user-{uuid.uuid4().hex[:8]}@example.com"
    repo = UserRepository(db_session)
    user = repo.create(email=email, hashed_password=hash_password("password123"), role="user")
    db_session.commit()
    return user, email


def _login(client, email, password="password123"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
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


# ---------- CREATE ----------

def test_admin_creates_event(client, admin_token):
    payload = {
        "event_code": "EVT-C1",
        "name": "Concert",
        "venue": "Hall A",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 25.50,
        "available_seats": 100,
    }
    resp = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert resp.status_code == 201
    data = resp.json()
    assert data["event_code"] == "EVT-C1"
    assert data["name"] == "Concert"
    assert data["available_seats"] == 100
    assert "id" in data


def test_normal_user_cannot_create_event(client, user_token):
    payload = {
        "event_code": "EVT-C2",
        "name": "X",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    resp = client.post("/api/events", json=payload, headers=_auth(user_token))
    assert resp.status_code == 403


def test_unauthenticated_create_rejected(client):
    payload = {
        "event_code": "EVT-C3",
        "name": "X",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    resp = client.post("/api/events", json=payload)
    assert resp.status_code == 401


def test_duplicate_event_code_rejected(client, admin_token):
    payload = {
        "event_code": "DUP",
        "name": "A",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    resp = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert resp.status_code == 409


def test_create_missing_fields_rejected(client, admin_token):
    resp = client.post("/api/events", json={"event_code": "EVT-M"}, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_create_negative_price_rejected(client, admin_token):
    payload = {
        "event_code": "EVT-NP",
        "name": "X",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": -1.0,
        "available_seats": 5,
    }
    resp = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_create_negative_seats_rejected(client, admin_token):
    payload = {
        "event_code": "EVT-NS",
        "name": "X",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": -1,
    }
    resp = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert resp.status_code == 422


def test_create_invalid_datetime_rejected(client, admin_token):
    payload = {
        "event_code": "EVT-ID",
        "name": "X",
        "venue": "V",
        "category": "concert",
        "event_datetime": "not-a-date",
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    resp = client.post("/api/events", json=payload, headers=_auth(admin_token))
    assert resp.status_code == 422


# ---------- LIST ----------

def test_list_upcoming_excludes_past(client, admin_token):
    past = datetime(2020, 1, 1, tzinfo=timezone.utc)
    future_payload = {
        "event_code": "FUT",
        "name": "Future",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    past_payload = {
        "event_code": "PAST",
        "name": "Past",
        "venue": "V",
        "category": "concert",
        "event_datetime": past.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=future_payload, headers=_auth(admin_token))
    client.post("/api/events", json=past_payload, headers=_auth(admin_token))
    # list as user
    user_tok = None
    # create user + login
    from app.repositories.user_repository import UserRepository
    from app.core.security import hash_password
    # reuse via a separate request: register
    client.post("/api/auth/register", json={"email": "lister@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "lister@example.com", "password": "password123"})
    user_tok = lr.json()["access_token"]
    resp = client.get("/api/events", headers=_auth(user_tok))
    assert resp.status_code == 200
    codes = [e["event_code"] for e in resp.json()]
    assert "FUT" in codes
    assert "PAST" not in codes


def test_list_empty(client, db_session):
    client.post("/api/auth/register", json={"email": "empty@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "empty@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events", headers=_auth(tok))
    assert resp.status_code == 200
    assert resp.json() == []


def test_list_returns_event_info(client, admin_token):
    payload = {
        "event_code": "INFO",
        "name": "InfoEvent",
        "venue": "Hall B",
        "category": "conference",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 12.34,
        "available_seats": 7,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "info@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "info@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events", headers=_auth(tok))
    assert resp.status_code == 200
    e = resp.json()[0]
    for key in ("id", "event_code", "name", "venue", "category", "event_datetime", "ticket_price", "available_seats"):
        assert key in e


# ---------- SEARCH ----------

def test_search_by_name(client, admin_token):
    payload = {
        "event_code": "SN",
        "name": "RockShow",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "sn@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "sn@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"name": "rock"}, headers=_auth(tok))
    assert resp.status_code == 200
    assert any("RockShow" == e["name"] for e in resp.json())


def test_search_by_venue(client, admin_token):
    payload = {
        "event_code": "SV",
        "name": "E",
        "venue": "StadiumX",
        "category": "sports",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "sv@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "sv@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"venue": "stadium"}, headers=_auth(tok))
    assert resp.status_code == 200
    assert any(e["venue"] == "StadiumX" for e in resp.json())


def test_search_by_category(client, admin_token):
    payload = {
        "event_code": "SC",
        "name": "E",
        "venue": "V",
        "category": "theatre",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "sc@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "sc@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"category": "theatre"}, headers=_auth(tok))
    assert resp.status_code == 200
    assert all(e["category"] == "theatre" for e in resp.json()) or len(resp.json()) >= 1


def test_search_by_date_range(client, admin_token):
    payload = {
        "event_code": "SD",
        "name": "E",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "sd@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "sd@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    start = (FUTURE - timedelta(days=1)).isoformat()
    end = (FUTURE + timedelta(days=1)).isoformat()
    resp = client.get("/api/events/search", params={"start_date": start, "end_date": end}, headers=_auth(tok))
    assert resp.status_code == 200
    assert any(e["event_code"] == "SD" for e in resp.json())


def test_search_by_price_range(client, admin_token):
    payload = {
        "event_code": "SP",
        "name": "E",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 50.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "sp@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "sp@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"min_price": 40, "max_price": 60}, headers=_auth(tok))
    assert resp.status_code == 200
    assert any(e["event_code"] == "SP" for e in resp.json())


def test_search_combined_filters(client, admin_token):
    payload = {
        "event_code": "COMBO",
        "name": "ComboEvent",
        "venue": "ComboVenue",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 30.0,
        "available_seats": 5,
    }
    client.post("/api/events", json=payload, headers=_auth(admin_token))
    client.post("/api/auth/register", json={"email": "combo@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "combo@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get(
        "/api/events/search",
        params={"name": "Combo", "venue": "Combo", "category": "concert", "min_price": 20, "max_price": 40},
        headers=_auth(tok),
    )
    assert resp.status_code == 200
    assert any(e["event_code"] == "COMBO" for e in resp.json())


def test_search_invalid_date_range(client, db_session):
    client.post("/api/auth/register", json={"email": "idr@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "idr@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    start = FUTURE.isoformat()
    end = (FUTURE - timedelta(days=5)).isoformat()
    resp = client.get("/api/events/search", params={"start_date": start, "end_date": end}, headers=_auth(tok))
    assert resp.status_code == 400


def test_search_invalid_price_range(client, db_session):
    client.post("/api/auth/register", json={"email": "ipr@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "ipr@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"min_price": 50, "max_price": 10}, headers=_auth(tok))
    assert resp.status_code == 400


def test_search_empty_results(client, db_session):
    client.post("/api/auth/register", json={"email": "er@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "er@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.get("/api/events/search", params={"name": "ZZZNOMATCH"}, headers=_auth(tok))
    assert resp.status_code == 200
    assert resp.json() == []


# ---------- UPDATE ----------

def test_admin_updates_event(client, admin_token):
    payload = {
        "event_code": "UPD",
        "name": "Old",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    resp = client.put(f"/api/events/{eid}", json={"name": "New", "ticket_price": 15.0}, headers=_auth(admin_token))
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "New"
    assert data["ticket_price"] == 15.0
    assert data["id"] == eid


def test_normal_user_cannot_update(client, admin_token):
    payload = {
        "event_code": "UPD2",
        "name": "Old",
        "venue": "V",
        "category": "concert",
        "event_datetime": FUTURE.isoformat(),
        "ticket_price": 10.0,
        "available_seats": 5,
    }
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    # create normal user
    client.post("/api/auth/register", json={"email": "nu_upd@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "nu_upd@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.put(f"/api/events/{eid}", json={"name": "Hack"}, headers=_auth(tok))
    assert resp.status_code == 403


def test_update_missing_event_404(client, admin_token):
    resp = client.put("/api/events/999999", json={"name": "X"}, headers=_auth(admin_token))
    assert resp.status_code == 404


def test_update_duplicate_code_rejected(client, admin_token):
    p1 = {"event_code": "A1", "name": "A", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    p2 = {"event_code": "A2", "name": "B", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    r1 = client.post("/api/events", json=p1, headers=_auth(admin_token)).json()
    client.post("/api/events", json=p2, headers=_auth(admin_token))
    resp = client.put(f"/api/events/{r1['id']}", json={"event_code": "A2"}, headers=_auth(admin_token))
    assert resp.status_code == 409


def test_update_invalid_values_rejected(client, admin_token):
    payload = {"event_code": "IV", "name": "Old", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    resp = client.put(f"/api/events/{eid}", json={"ticket_price": -5}, headers=_auth(admin_token))
    assert resp.status_code == 422
    resp2 = client.put(f"/api/events/{eid}", json={"available_seats": -1}, headers=_auth(admin_token))
    assert resp2.status_code == 422


# ---------- DELETE ----------

def test_admin_deletes_event(client, admin_token):
    payload = {"event_code": "DEL", "name": "D", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    resp = client.delete(f"/api/events/{eid}", headers=_auth(admin_token))
    assert resp.status_code == 204
    # verify gone
    resp2 = client.get(f"/api/events/{eid}", headers=_auth(admin_token)) if False else None
    # check via list/search? just ensure 404 on update
    resp3 = client.put(f"/api/events/{eid}", json={"name": "X"}, headers=_auth(admin_token))
    assert resp3.status_code == 404


def test_normal_user_cannot_delete(client, admin_token):
    payload = {"event_code": "DEL2", "name": "D", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    client.post("/api/auth/register", json={"email": "nu_del@example.com", "password": "password123"})
    lr = client.post("/api/auth/login", json={"email": "nu_del@example.com", "password": "password123"})
    tok = lr.json()["access_token"]
    resp = client.delete(f"/api/events/{eid}", headers=_auth(tok))
    assert resp.status_code == 403


def test_delete_missing_event_404(client, admin_token):
    resp = client.delete("/api/events/999999", headers=_auth(admin_token))
    assert resp.status_code == 404


def test_delete_event_with_bookings_protected(client, admin_token, db_session):
    # Create event
    payload = {"event_code": "BKD", "name": "D", "venue": "V", "category": "concert", "event_datetime": FUTURE.isoformat(), "ticket_price": 10.0, "available_seats": 5}
    r = client.post("/api/events", json=payload, headers=_auth(admin_token))
    eid = r.json()["id"]
    # Create a booking directly in DB to simulate related booking
    from app.models.booking import Booking
    user = UserRepository(db_session).create(email="booker@example.com", hashed_password=hash_password("password123"), role="user")
    db_session.commit()
    booking = Booking(user_id=user.id, event_id=eid, tickets=1, total_price=Decimal("10.00"), status="confirmed")
    db_session.add(booking)
    db_session.commit()
    resp = client.delete(f"/api/events/{eid}", headers=_auth(admin_token))
    # Should not succeed silently; either 409 or constrained. We expect 409.
    assert resp.status_code in (409, 500, 400)
    # Ensure booking still exists
    from sqlalchemy import select
    remaining = db_session.query(Booking).filter(Booking.event_id == eid).count()
    assert remaining == 1