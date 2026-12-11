# API Contract – Event Ticket Booking System

Base URL (development): `http://localhost:8000` (backend) consumed by frontend via
`VITE_API_BASE_URL` (proposed). All paths below are prefixed with `/api`.

Authentication: JWT Bearer token in `Authorization: Bearer <token>` header for all endpoints
except `POST /api/auth/register` and `POST /api/auth/login`.

## 1. Authentication

### POST /api/auth/register
- Purpose: Register a new user.
- Auth: None (public).
- Request body (proposed): `{ "email": string, "password": string, "full_name": string (optional), "is_admin": boolean (optional, default false) }`
- Response (proposed): `201 Created` with `{ "id", "email", "full_name", "is_admin", "created_at" }`.
- Errors (proposed): `400` if email already registered; `422` for validation errors.

### POST /api/auth/login
- Purpose: Authenticate and issue JWT.
- Auth: None (public).
- Request body (proposed): `{ "email": string, "password": string }` (or OAuth2 password form).
- Response (proposed): `200 OK` with `{ "access_token": string, "token_type": "bearer", "expires_in": number }`.
- Errors (proposed): `401` invalid credentials.

## 2. Events

### POST /api/events  (Admin only)
- Purpose: Create a new event.
- Auth: Bearer JWT, admin role required.
- Request body:
  `{ "event_code": string (unique, 1-50), "name": string, "venue": string, "category": "concert"|"conference"|"sports"|"theatre", "event_datetime": ISO-8601 datetime, "ticket_price": number (>=0), "available_seats": integer (>=0) }`
- Response: `201 Created` with the created event object.
- Errors: `409` if `event_code` already exists; `422` validation; `403` if not admin; `401` unauthenticated.

### GET /api/events
- Purpose: List all upcoming events.
- Auth: Bearer JWT (protected).
- Query params: `skip` (int, default 0), `limit` (int, default 100, max 500).
- Response: `200 OK` with array of event objects (only events whose `event_datetime` >= now).
- Errors: `401` unauthenticated.

### GET /api/events/search
- Purpose: Search events by name, venue, category, date range, or price range.
- Auth: Bearer JWT (protected).
- Query params: `name`, `venue`, `category`, `start_date` (alias `date_from`), `end_date` (alias `date_to`), `min_price` (>=0), `max_price` (>=0). All optional; combinable.
- Validation: `start_date` <= `end_date`; `min_price` <= `max_price`; invalid ranges -> `400`.
- Response: `200 OK` with array of matching event objects (empty array if none).
- Errors: `400` invalid range; `401` unauthenticated; `422` invalid param type.

### PUT /api/events/{id}  (Admin only)
- Purpose: Update an event's details.
- Auth: Bearer JWT, admin role required.
- Path: `id` = event unique ID.
- Request body: partial event fields (same as create, all optional).
- Response: `200 OK` with updated event object.
- Errors: `404` not found; `409` if new `event_code` clashes; `403` if not admin; `422` validation.

### DELETE /api/events/{id}  (Admin only)
- Purpose: Delete an event.
- Auth: Bearer JWT, admin role required.
- Response: `204 No Content`.
- Errors: `404` not found; `403` if not admin; `409` if event has related bookings (protected).

## 3. Bookings

### POST /api/events/{id}/book
- Purpose: Book tickets for an event.
- Auth: Bearer JWT (any authenticated user).
- Path: `id` = event unique ID.
- Request body: `{ "tickets": integer (>=1) }`.
- Business rules: tickets whole number >=1 and <= available_seats; event must not have started; seats decrease by tickets; total_price = ticket_price (snapshot) × tickets.
- Response: `201 Created` with booking object `{ "id", "user_id", "event_id", "tickets", "total_price", "booked_at", "status": "confirmed", "event": {...} }`.
- Errors: `401` unauthenticated; `404` event not found; `409` insufficient seats or event started; `422` invalid ticket count.

### POST /api/events/{id}/add-seats  (Admin only)
- Purpose: Add seats to an event.
- Auth: Bearer JWT, admin role required.
- Path: `id` = event unique ID.
- Request body: `{ "seats": integer (>=1) }`.
- Response: `200 OK` with updated event object (available_seats increased).
- Errors: `401` unauthenticated; `403` not admin; `404` not found; `422` invalid seat count.

### GET /api/bookings/me
- Purpose: List the logged-in user's bookings.
- Auth: Bearer JWT.
- Query params: `skip` (int, default 0), `limit` (int, default 100, max 500).
- Response: `200 OK` with array of booking objects (include related event summary).
- Security: only the authenticated user's bookings; no user_id query param.
- Errors: `401` unauthenticated.

### POST /api/bookings/{id}/cancel
- Purpose: Cancel a booking made by the current user.
- Auth: Bearer JWT (owner only).
- Path: `id` = booking unique ID.
- Business rules: only the booking owner; only before the event starts; marks status=cancelled; restores tickets to available_seats; cannot cancel twice; record preserved.
- Response: `200 OK` with updated booking object (status=cancelled).
- Errors: `401` unauthenticated; `403` not owner; `404` not found; `409` already cancelled or event started.

## 4. Domain Entities

### Event (implemented schema)
- `id` (integer PK)
- `event_code` (string, unique)
- `name` (string)
- `venue` (string)
- `category` (enum: concert, conference, sports, theatre)
- `event_datetime` (timestamptz)
- `ticket_price` (number)
- `available_seats` (integer >= 0)
- `created_at`, `updated_at` (timestamptz)

### Booking (per PDF)
- `id` (unique ID)
- `user_id` (FK to user)
- `event_id` (FK to event)
- `tickets` (integer >= 1)
- `total_price` (ticket price at booking time × tickets)
- `booked_at` (datetime)
- `status` (enum: confirmed, cancelled)

### User (proposed)
- `id`, `email` (unique), `hashed_password`, `full_name`, `is_admin`, `created_at`

## 5. Business Rules (from PDF)

1. **Unique event code:** no two events share an event code; create/update with a duplicate code
   is rejected with a clear error.
2. **Ticket count:** whole number >= 1 and <= seats available; invalid requests rejected with a
   clear error and no change to seats available.
3. **No past events:** an event whose date/time has passed cannot be booked.
4. **Booking record:** every successful booking stores user, event, number of tickets, total price
   (price at booking time × tickets), booking date/time, status (confirmed/cancelled).
5. **Cancellation:** only the booking owner; only before the event starts; marks cancelled and
   returns tickets to seats available; cannot cancel twice.

## 6. Status Values
- Booking status: `confirmed`, `cancelled`.
- Event category: `concert`, `conference`, `sports`, `theatre`.

## 7. Authentication – Implemented Details (Part 3)

- `POST /api/auth/register` request: `{ "email": string, "password": string (min 8) }`.
  Extra fields (e.g. `role`) are ignored; role is always `user`.
- `POST /api/auth/register` response: `{ "id", "email", "role", "created_at" }` (201).
- `POST /api/auth/login` request: `{ "email": string, "password": string }`.
- `POST /api/auth/login` response: `{ "access_token", "token_type": "bearer", "expires_in" }`.
- Protected endpoints require `Authorization: Bearer <token>`.
- JWT: HS256, subject = user id, includes role claim (not trusted; DB role used).
- Password hashing: Argon2id.
- Admin provisioning: `python scripts/create_admin.py --email ... --password ...` (no public admin registration).

## 7. Notes on Proposed vs. Specified

Fields such as `full_name`, `is_admin`, timestamps, pagination, and exact error message text are
**proposed** by this document and are not explicitly specified in the PDF. Any change to the
endpoint paths or HTTP methods above would require explicit approval (per continuity rules).
