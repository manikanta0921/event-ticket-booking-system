# Event Ticket Booking System

A full-stack event ticket booking application built for the Incubyte assessment.

## Overview
- Backend: FastAPI + SQLAlchemy + PostgreSQL + Alembic + JWT
- Frontend: React + Vite + Tailwind CSS + React Router + Axios
- Features: user registration/login, event management, search/filtering, ticket booking, cancellation, admin seat management.

## Technology Stack
- Backend: Python 3.13, FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, Pydantic, PyJWT, Argon2
- Frontend: React 19, Vite 8, Tailwind CSS 3, React Router 7, Axios
- Testing: Pytest (backend), Vitest (frontend)

## Project Structure
```
backend/   FastAPI backend
frontend/  React frontend
docs/      Documentation and reports
```

## Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+

## Environment Configuration
Backend (`backend/.env`):
```
DATABASE_URL=postgresql+psycopg2://eventuser:eventpass@localhost:5432/event_ticket_booking
TEST_DATABASE_URL=postgresql+psycopg2://eventuser:eventpass@localhost:5432/event_ticket_booking_test
SECRET_KEY=change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
BACKEND_CORS_ORIGINS=http://localhost:5173
```

Frontend (`frontend/.env`):
```
VITE_API_BASE_URL=http://localhost:8000
```

## PostgreSQL Setup
```sql
CREATE USER eventuser WITH PASSWORD 'eventpass';
CREATE DATABASE event_ticket_booking OWNER eventuser;
CREATE DATABASE event_ticket_booking_test OWNER eventuser;
```

## Migrations
```bash
cd backend
./venv/Scripts/python.exe -m alembic upgrade head
```

## Backend Startup
```bash
cd backend
./venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
API docs: http://127.0.0.1:8000/docs

## Frontend Startup
```bash
cd frontend
npm install
npm run dev
```
App: http://127.0.0.1:5173

## Testing
Backend:
```bash
cd backend
./venv/Scripts/python.exe -m pytest
```
Frontend:
```bash
cd frontend
npm run test
npm run build
```

## Admin Functionality
Create an admin:
```bash
cd backend
python scripts/create_admin.py --email admin@example.com --password password123
```

## Troubleshooting
- Ensure PostgreSQL is running and credentials match `.env`.
- Run migrations before starting backend.
- Use Node 18+ and Python 3.11+.

## Security
- JWT bearer tokens; Argon2 password hashing.
- Role-based access control for admin endpoints.
- Do not commit secrets; use environment variables.