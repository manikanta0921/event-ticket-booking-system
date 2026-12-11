"""Pydantic schemas for Event resources."""

from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_serializer


class EventCategory(str, Enum):
    CONCERT = "concert"
    CONFERENCE = "conference"
    SPORTS = "sports"
    THEATRE = "theatre"


class EventBase(BaseModel):
    event_code: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=255)
    venue: str = Field(..., min_length=1, max_length=255)
    category: EventCategory
    event_datetime: datetime
    ticket_price: Decimal = Field(..., ge=0)
    available_seats: int = Field(..., ge=0)


class EventCreate(EventBase):
    """Payload for creating an event."""


class EventUpdate(BaseModel):
    """Partial update payload for an event. All fields optional."""

    event_code: Optional[str] = Field(None, min_length=1, max_length=50)
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    venue: Optional[str] = Field(None, min_length=1, max_length=255)
    category: Optional[EventCategory] = None
    event_datetime: Optional[datetime] = None
    ticket_price: Optional[Decimal] = Field(None, ge=0)
    available_seats: Optional[int] = Field(None, ge=0)


class EventResponse(EventBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("ticket_price")
    def _serialize_price(self, value):
        return float(value) if value is not None else None