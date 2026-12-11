from app.database.base import Base
from app.database.session import engine

# Import models so their metadata is registered before create_all.
import app.models.user  # noqa: F401
import app.models.event  # noqa: F401
import app.models.booking  # noqa: F401


def create_tables() -> None:
    Base.metadata.create_all(bind=engine)


def drop_tables() -> None:
    Base.metadata.drop_all(bind=engine)
