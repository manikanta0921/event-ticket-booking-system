"""Business logic for booking management."""

from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional

from fastapi import HTTPException, status
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    def __init__(self, db: Session):
        self.db = db
        self.booking_repo = BookingRepository(db)
        self.event_repo = EventRepository(db)

    def _now(self) -> datetime:
        return datetime.now(timezone.utc)

    def book_event(self, event_id: int, user_id: int, tickets: int):
        if tickets is None or tickets < 1:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="tickets must be a positive integer",
            )

        event = self.event_repo.get_by_id(event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )

        if event.event_datetime <= self._now():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event has already started",
            )

        # Atomic conditional update to prevent overselling.
        result = self.db.execute(
            update(Event)
            .where(Event.id == event_id, Event.available_seats >= tickets)
            .values(available_seats=Event.available_seats - tickets)
        )
        if result.rowcount != 1:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Insufficient seats available",
            )

        total_price = (event.ticket_price or Decimal("0")) * tickets
        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=total_price,
            status="confirmed",
        )
        created = self.booking_repo.create(booking)
        # Attach event for response serialization.
        created.event = event
        self.db.flush()
        return created

    def add_seats(self, event_id: int, seats: int):
        if seats is None or seats < 1:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="seats must be a positive integer",
            )
        event = self.event_repo.get_by_id(event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )
        self.db.execute(
            update(Event)
            .where(Event.id == event_id)
            .values(available_seats=Event.available_seats + seats)
        )
        self.db.flush()
        refreshed = self.event_repo.get_by_id(event_id)
        return refreshed

    def list_my_bookings(self, user_id: int, skip: int = 0, limit: int = 100):
        if skip < 0:
            skip = 0
        if limit < 1 or limit > 500:
            limit = 100
        return self.booking_repo.get_by_user(user_id, skip=skip, limit=limit)

    def cancel_booking(self, booking_id: int, user_id: int):
        booking = self.booking_repo.get_by_id(booking_id)
        if booking is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )
        if booking.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to cancel this booking",
            )
        if booking.status != "confirmed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Booking is already cancelled",
            )

        event = self.event_repo.get_by_id(booking.event_id)
        if event is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found",
            )
        if event.event_datetime <= self._now():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Event has already started",
            )

        # Atomic status transition to prevent double cancellation.
        result = self.db.execute(
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == "confirmed")
            .values(status="cancelled")
        )
        if result.rowcount != 1:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Booking is already cancelled",
            )

        # Restore seats.
        self.db.execute(
            update(Event)
            .where(Event.id == event.id)
            .values(available_seats=Event.available_seats + booking.tickets)
        )
        self.db.flush()

        refreshed = self.booking_repo.get_by_id(booking_id)
        if refreshed is not None:
            refreshed.event = event
        return refreshed if refreshed is not None else booking