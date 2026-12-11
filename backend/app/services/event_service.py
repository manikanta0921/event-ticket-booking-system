"""Business logic for Event management."""

from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreate, EventUpdate


class EventService:
    def __init__(self, db: Session):
        self.repo = EventRepository(db)
        self.db = db

    def create_event(self, payload: EventCreate):
        if self.repo.code_exists(payload.event_code):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event code already exists",
            )
        try:
            with self.db.begin_nested():
                event = self.repo.create(
                    event_code=payload.event_code,
                    name=payload.name,
                    venue=payload.venue,
                    category=payload.category.value if hasattr(payload.category, "value") else payload.category,
                    event_datetime=payload.event_datetime,
                    ticket_price=payload.ticket_price,
                    available_seats=payload.available_seats,
                )
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event code already exists",
            )
        return event

    def list_upcoming(self, skip: int = 0, limit: int = 100):
        if skip < 0:
            skip = 0
        if limit < 1 or limit > 500:
            limit = 100
        return self.repo.list_upcoming(skip=skip, limit=limit)

    def search_events(
        self,
        name: Optional[str] = None,
        venue: Optional[str] = None,
        category: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
    ):
        # Support aliases for date range.
        if start_date is None:
            start_date = date_from
        if end_date is None:
            end_date = date_to

        # Validate date range.
        if start_date is not None and end_date is not None and start_date > end_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="start_date must not be after end_date",
            )
        # Validate price range.
        if min_price is not None and min_price < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="min_price must not be negative",
            )
        if max_price is not None and max_price < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="max_price must not be negative",
            )
        if min_price is not None and max_price is not None and min_price > max_price:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="min_price must not be greater than max_price",
            )

        min_dec = Decimal(str(min_price)) if min_price is not None else None
        max_dec = Decimal(str(max_price)) if max_price is not None else None

        return self.repo.search(
            name=name,
            venue=venue,
            category=category,
            start_date=start_date,
            end_date=end_date,
            min_price=min_dec,
            max_price=max_dec,
        )

    def get_event(self, event_id: int):
        event = self.repo.get_by_id(event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )
        return event

    def update_event(self, event_id: int, payload: EventUpdate):
        event = self.repo.get_by_id(event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )
        if payload.event_code is not None and self.repo.code_exists(
            payload.event_code, exclude_id=event_id
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event code already exists",
            )
        fields = {}
        if payload.event_code is not None:
            fields["event_code"] = payload.event_code
        if payload.name is not None:
            fields["name"] = payload.name
        if payload.venue is not None:
            fields["venue"] = payload.venue
        if payload.category is not None:
            fields["category"] = (
                payload.category.value if hasattr(payload.category, "value") else payload.category
            )
        if payload.event_datetime is not None:
            fields["event_datetime"] = payload.event_datetime
        if payload.ticket_price is not None:
            fields["ticket_price"] = payload.ticket_price
        if payload.available_seats is not None:
            fields["available_seats"] = payload.available_seats

        try:
            with self.db.begin_nested():
                updated = self.repo.update(event, **fields)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event code already exists",
            )
        return updated

    def delete_event(self, event_id: int):
        event = self.repo.get_by_id(event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )
        try:
            with self.db.begin_nested():
                self.repo.delete(event)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete event with existing bookings",
            )
        return None