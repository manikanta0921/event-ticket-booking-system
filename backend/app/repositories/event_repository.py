"""Data-access layer for Event entities."""

from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, event_id: int) -> Optional[Event]:
        return self.db.get(Event, event_id)

    def get_by_id_for_update(self, event_id: int) -> Optional[Event]:
        return (
            self.db.query(Event)
            .filter(Event.id == event_id)
            .with_for_update()
            .first()
        )

    def get_by_code(self, event_code: str) -> Optional[Event]:
        return (
            self.db.query(Event)
            .filter(Event.event_code == event_code)
            .first()
        )

    def code_exists(self, event_code: str, exclude_id: Optional[int] = None) -> bool:
        q = self.db.query(Event).filter(Event.event_code == event_code)
        if exclude_id is not None:
            q = q.filter(Event.id != exclude_id)
        return q.first() is not None

    def list_upcoming(
        self, skip: int = 0, limit: int = 100, now: Optional[datetime] = None
    ) -> List[Event]:
        if now is None:
            now = datetime.now(timezone.utc)
        return (
            self.db.query(Event)
            .filter(Event.event_datetime >= now)
            .order_by(Event.event_datetime.asc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def search(
        self,
        name: Optional[str] = None,
        venue: Optional[str] = None,
        category: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        min_price: Optional[Decimal] = None,
        max_price: Optional[Decimal] = None,
    ) -> List[Event]:
        q = self.db.query(Event)
        if name:
            q = q.filter(Event.name.ilike(f"%{name}%"))
        if venue:
            q = q.filter(Event.venue.ilike(f"%{venue}%"))
        if category:
            q = q.filter(Event.category.ilike(f"%{category}%"))
        if start_date is not None:
            q = q.filter(Event.event_datetime >= start_date)
        if end_date is not None:
            q = q.filter(Event.event_datetime <= end_date)
        if min_price is not None:
            q = q.filter(Event.ticket_price >= min_price)
        if max_price is not None:
            q = q.filter(Event.ticket_price <= max_price)
        return q.order_by(Event.event_datetime.asc()).all()

    def create(self, **fields) -> Event:
        event = Event(**fields)
        self.db.add(event)
        self.db.flush()
        self.db.refresh(event)
        return event

    def update(self, event: Event, **fields) -> Event:
        for key, value in fields.items():
            if value is not None:
                setattr(event, key, value)
        self.db.flush()
        self.db.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self.db.delete(event)
        self.db.flush()