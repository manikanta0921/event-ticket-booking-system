"""Data-access layer for Booking entities."""

from typing import List, Optional

from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking


class BookingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, booking_id: int) -> Optional[Booking]:
        return self.db.get(Booking, booking_id)

    def get_by_user(
        self, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[Booking]:
        return (
            self.db.query(Booking)
            .options(joinedload(Booking.event))
            .filter(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create(self, booking: Booking) -> Booking:
        self.db.add(booking)
        self.db.flush()
        self.db.refresh(booking)
        return booking