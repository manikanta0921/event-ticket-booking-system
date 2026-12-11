"""Event management API routes."""

from datetime import datetime
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_admin, get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import AddSeatsRequest, BookingCreate, BookingResponse
from app.schemas.event import EventCreate, EventResponse, EventUpdate
from app.services.booking_service import BookingService
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


def _service(db: Session) -> EventService:
    return EventService(db)


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(get_current_admin)],
)
def create_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    service = _service(db)
    event = service.create_event(payload)
    db.commit()
    return event


@router.get(
    "/search",
    response_model=List[EventResponse],
    dependencies=[Depends(get_current_user)],
)
def search_events(
    name: Optional[str] = Query(None),
    venue: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
    db: Session = Depends(get_db),
):
    service = _service(db)
    return service.search_events(
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
        date_from=date_from,
        date_to=date_to,
    )


@router.get(
    "",
    response_model=List[EventResponse],
    dependencies=[Depends(get_current_user)],
)
def list_events(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    service = _service(db)
    return service.list_upcoming(skip=skip, limit=limit)


@router.put(
    "/{event_id}",
    response_model=EventResponse,
    dependencies=[Depends(get_current_admin)],
)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    service = _service(db)
    event = service.update_event(event_id, payload)
    db.commit()
    return event


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(get_current_admin)],
)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    service = _service(db)
    service.delete_event(event_id)
    db.commit()
    return None

@router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(get_current_user)],
)
def book_event(
    event_id: int,
    payload: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = BookingService(db)
    booking = service.book_event(event_id=event_id, user_id=current_user.id, tickets=payload.tickets)
    db.commit()
    return booking


@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse,
    dependencies=[Depends(get_current_admin)],
)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    service = BookingService(db)
    event = service.add_seats(event_id=event_id, seats=payload.seats)
    db.commit()
    return event
