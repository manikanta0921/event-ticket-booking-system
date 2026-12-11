# Database Design – Event Ticket Booking System

## Database
PostgreSQL. Connection configured via `DATABASE_URL` / `TEST_DATABASE_URL` environment variables.

## Tables

### users
- `id` (PK, int)
- `email` (unique, not null, indexed)
- `hashed_password` (not null)
- `role` (not null, default "user")
- `created_at`, `updated_at` (timestamptz, not null)

### events
- `id` (PK, int)
- `event_code` (unique, not null, indexed)
- `name` (not null)
- `venue` (not null)
- `category` (not null, indexed)
- `event_datetime` (timestamptz, not null, indexed)
- `ticket_price` (numeric(10,2), not null)
- `available_seats` (int, not null, default 0)
- `created_at`, `updated_at` (timestamptz, not null)

### bookings
- `id` (PK, int)
- `user_id` (FK -> users.id, ON DELETE RESTRICT, not null, indexed)
- `event_id` (FK -> events.id, ON DELETE RESTRICT, not null, indexed)
- `tickets` (int, not null)
- `total_price` (numeric(10,2), not null)
- `booked_at` (timestamptz, not null)
- `status` (varchar(20), not null, default "confirmed")

## Relationships
- User 1..* Booking (one user can have many bookings)
- Event 1..* Booking (one event can have many bookings)
- Each Booking belongs to exactly one User and one Event.

## Delete Behavior
Foreign keys use `ON DELETE RESTRICT` to prevent accidental deletion of historical booking records
when a user or event is removed. Application-level handling will be added in later stages.

## Indexes
Primary keys, unique constraints (email, event_code), and foreign-key columns are indexed.
Additional indexes on `events.category` and `events.event_datetime` support filtering/search.
