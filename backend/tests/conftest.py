import os

# Ensure the test database is used before application settings are instantiated.
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg2://eventuser:eventpass@localhost:5432/event_ticket_booking_test",
)
os.environ.setdefault(
    "TEST_DATABASE_URL",
    "postgresql+psycopg2://eventuser:eventpass@localhost:5432/event_ticket_booking_test",
)

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.database.base import Base
import app.models  # noqa: F401


@pytest.fixture(scope="session")
def test_engine():
    url = os.environ["TEST_DATABASE_URL"]
    engine = create_engine(url, pool_pre_ping=True, future=True)
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine) -> Session:
    connection = test_engine.connect()
    transaction = connection.begin()
    session_factory = sessionmaker(
        bind=connection,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint",
    )
    session = session_factory()
    yield session
    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def client(db_session):
    from fastapi.testclient import TestClient

    from app.database.session import get_db
    from app.main import app

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
