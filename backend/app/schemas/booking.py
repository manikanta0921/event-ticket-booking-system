"""Pydantic schemas for Booking resources."""

from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_serializer


class BookingCreate(BaseModel):
    tickets: int = Field(..., ge=1)


class AddSeatsRequest(BaseModel):
    seats: int = Field(..., ge=1)


class EventSummary(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_datetime: datetime
    ticket_price: float

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("ticket_price")
    def _serialize_price(self, value):
        return float(value) if value is not None else None


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str
    event: Optional[EventSummary] = None

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("total_price")
    def _serialize_total(self, value):
        return float(value) if value is not None else None