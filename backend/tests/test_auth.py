from datetime import timedelta

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.core.dependencies import get_current_admin, get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository


def test_register_success(client):
    resp = client.post("/api/auth/register", json={"email": "new@example.com", "password": "password123"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["email"] == "new@example.com"
    assert data["role"] == "user"
    assert "id" in data
    assert "hashed_password" not in data
    assert "password" not in data


def test_register_duplicate_email(client):
    client.post("/api/auth/register", json={"email": "dup@example.com", "password": "password123"})
    resp = client.post("/api/auth/register", json={"email": "dup@example.com", "password": "password123"})
    assert resp.status_code == 400
    assert "already" in resp.json()["detail"].lower()


def test_register_invalid_email(client):
    resp = client.post("/api/auth/register", json={"email": "not-an-email", "password": "password123"})
    assert resp.status_code == 422


def test_register_missing_fields(client):
    resp = client.post("/api/auth/register", json={"email": "x@example.com"})
    assert resp.status_code == 422
    resp2 = client.post("/api/auth/register", json={"password": "password123"})
    assert resp2.status_code == 422


def test_password_hashed_not_plaintext(db_session):
    from app.services.auth_service import AuthService
    user = AuthService(db_session).register(email="hp@example.com", password="password123")
    db_session.commit()
    assert user.hashed_password != "password123"
    assert verify_password("password123", user.hashed_password) is True
    assert verify_password("wrong", user.hashed_password) is False


def test_default_user_role(client):
    resp = client.post("/api/auth/register", json={"email": "role@example.com", "password": "password123"})
    assert resp.json()["role"] == "user"


def test_admin_role_escalation_ignored(client):
    resp = client.post("/api/auth/register", json={"email": "esc@example.com", "password": "password123", "role": "admin"})
    assert resp.status_code in (201, 422)
    if resp.status_code == 201:
        assert resp.json()["role"] == "user"


def test_password_hash_not_returned(client):
    resp = client.post("/api/auth/register", json={"email": "safe@example.com", "password": "password123"})
    body = resp.text
    assert "hashed_password" not in body
    assert "password123" not in body


def test_login_success(client):
    client.post("/api/auth/register", json={"email": "login@example.com", "password": "password123"})
    resp = client.post("/api/auth/login", json={"email": "login@example.com", "password": "password123"})
    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password(client):
    client.post("/api/auth/register", json={"email": "wp@example.com", "password": "password123"})
    resp = client.post("/api/auth/login", json={"email": "wp@example.com", "password": "wrongpass"})
    assert resp.status_code == 401


def test_login_nonexistent_user(client):
    resp = client.post("/api/auth/login", json={"email": "nope@example.com", "password": "password123"})
    assert resp.status_code == 401


def test_login_missing_credentials(client):
    resp = client.post("/api/auth/login", json={"email": "x@example.com"})
    assert resp.status_code == 422


def test_login_returns_valid_jwt(client, db_session):
    client.post("/api/auth/register", json={"email": "jwt@example.com", "password": "password123"})
    resp = client.post("/api/auth/login", json={"email": "jwt@example.com", "password": "password123"})
    token = resp.json()["access_token"]
    from app.core.security import decode_access_token
    payload = decode_access_token(token)
    assert "sub" in payload
    user = UserRepository(db_session).get_by_email("jwt@example.com")
    assert payload["sub"] == str(user.id)


def test_access_with_valid_token(client, db_session):
    client.post("/api/auth/register", json={"email": "tok@example.com", "password": "password123"})
    login = client.post("/api/auth/login", json={"email": "tok@example.com", "password": "password123"})
    token = login.json()["access_token"]
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    user = get_current_user(credentials=creds, db=db_session)
    assert user.email == "tok@example.com"


def test_access_without_token(db_session):
    with pytest.raises(HTTPException) as exc:
        get_current_user(credentials=None, db=db_session)
    assert exc.value.status_code == 401


def test_access_malformed_token(db_session):
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials="not-a-jwt")
    with pytest.raises(HTTPException) as exc:
        get_current_user(credentials=creds, db=db_session)
    assert exc.value.status_code == 401


def test_access_expired_token(db_session):
    # create a user to resolve identity (not needed for decode failure, but token sub invalid anyway)
    token = create_access_token(subject="1", expires_delta=timedelta(seconds=-10))
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    with pytest.raises(HTTPException) as exc:
        get_current_user(credentials=creds, db=db_session)
    assert exc.value.status_code == 401


def test_access_invalid_signature(db_session):
    token = create_access_token(subject="1")
    # tamper
    tampered = token[:-4] + "aaaa"
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=tampered)
    with pytest.raises(HTTPException) as exc:
        get_current_user(credentials=creds, db=db_session)
    assert exc.value.status_code == 401


def test_user_identity_resolved(client, db_session):
    client.post("/api/auth/register", json={"email": "ident@example.com", "password": "password123"})
    login = client.post("/api/auth/login", json={"email": "ident@example.com", "password": "password123"})
    token = login.json()["access_token"]
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    user = get_current_user(credentials=creds, db=db_session)
    assert user.email == "ident@example.com"
    assert user.role == "user"


def test_normal_user_role(db_session):
    repo = UserRepository(db_session)
    u = repo.create(email="nu@example.com", hashed_password=hash_password("password123"), role="user")
    db_session.commit()
    assert u.role == "user"


def test_admin_role(db_session):
    repo = UserRepository(db_session)
    u = repo.create(email="adm@example.com", hashed_password=hash_password("password123"), role="admin")
    db_session.commit()
    assert u.role == "admin"


def test_normal_user_denied_admin(db_session):
    repo = UserRepository(db_session)
    u = repo.create(email="nu2@example.com", hashed_password=hash_password("password123"), role="user")
    db_session.commit()
    with pytest.raises(HTTPException) as exc:
        get_current_admin(current_user=u)
    assert exc.value.status_code == 403


def test_admin_allowed_admin(db_session):
    repo = UserRepository(db_session)
    u = repo.create(email="adm2@example.com", hashed_password=hash_password("password123"), role="admin")
    db_session.commit()
    result = get_current_admin(current_user=u)
    assert result.role == "admin"


def test_hash_password_and_verify():
    h = hash_password("secret123")
    assert h != "secret123"
    assert verify_password("secret123", h) is True
    assert verify_password("nope", h) is False
