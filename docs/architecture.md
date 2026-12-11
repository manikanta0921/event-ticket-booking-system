# Architecture

## Frontend
- React + Vite SPA.
- React Router for navigation.
- React Context for auth state.
- Axios client with JWT interceptor.
- Tailwind CSS for styling.

## Backend
- FastAPI application with routers: auth, events, bookings.
- SQLAlchemy ORM models: User, Event, Booking.
- Alembic migrations.
- JWT authentication via HTTPBearer.

## Communication
- Frontend calls FastAPI REST APIs at `VITE_API_BASE_URL`.
- CORS configured for `http://localhost:5173`.
- JWT sent as `Authorization: Bearer <token>`.

## Data Flow
- Events: list/search/create/update/delete/add-seats.
- Bookings: book/cancel/list; seat availability updated transactionally.