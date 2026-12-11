from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.session import check_database_connection
from app.routers.auth import router as auth_router
from app.routers.bookings import router as bookings_router
from app.routers.events import router as events_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: verify database connectivity (non-fatal).
    app.state.database_connected = check_database_connection()
    yield
    # Shutdown: nothing to clean up beyond engine disposal handled by process exit.


app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for the Event Ticket Booking System (Incubyte assessment).",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health_check() -> dict:
    """Application health check including database connectivity."""
    db_ok = getattr(app.state, "database_connected", False)
    # Re-check on each call for an up-to-date status.
    db_ok = check_database_connection()
    app.state.database_connected = db_ok
    return {
        "status": "ok" if db_ok else "degraded",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "database": "connected" if db_ok else "disconnected",
    }


@app.get("/", tags=["root"])
def root() -> dict:
    return {"message": f"Welcome to {settings.APP_NAME}", "docs": "/docs"}
