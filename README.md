# Event Ticket Booking System

A full-stack Event Ticket Booking System developed as part of the **Incubyte Software Engineering Assessment**.

The application allows users to discover events, register and log in, book tickets, and manage their reservations. Administrators can create and manage events and control seat availability.

## Live Application

- **Frontend:** https://event-ticket-booking-system-iota.vercel.app/login
- **Backend API:** https://event-ticket-booking-system-c9zi.onrender.com
- **API Documentation:** https://event-ticket-booking-system-c9zi.onrender.com/docs

## Screenshots

### 1. Application Homepage
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/9d1afed0-749e-479a-886f-1851f158dc81" />


### 2. User Login
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/dbe5fa24-15b2-489c-a6b2-382d1ead3a14" />

### 3. User Registration
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/8cec81de-936b-4fc4-a945-1f5b7ed380ff" />


### 4. Event Details and Booking
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/5b1271ea-6251-484e-961b-7f45475e27c3" />


### 5. My Bookings
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b2f23c79-7e40-441e-abc7-9c8bef5e5eb4" />


### 6. Admin Dashboard
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ac47728b-dd9b-49d9-a23b-3390b398c19c" />


### 7. Event Management
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d4917d59-b736-4659-a1f7-de09f607cb87" />


### 8. API Documentation
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/daf6b251-f2a9-47b1-bef7-319b88cdb254" />


### 9.Vercel – Frontend Deployment
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/64803fbb-daaa-4308-8538-211d85a41e3d" />


### 10.Neon – Database
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/bbbbf26f-1a21-44fa-a95f-85a9fb86f4fc" />


### 11.Render – Backend Deployment
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/4386c9c1-e233-4ba8-848b-4de41ec3e4cf" />




## Features

### User Features
- User registration and authentication.
- Secure JWT-based login.
- Browse available events.
- Search and filter events.
- View event details and availability.
- Book event tickets.
- View personal bookings.
- Cancel bookings.

### Admin Features
- Admin authentication and authorization.
- Create and manage events.
- Update event information.
- Delete events.
- Manage seat availability.

## Technology Stack

### Backend
- **Python 3.13** – Backend programming language
- **FastAPI** – High-performance REST API framework
- **SQLAlchemy 2.0** – ORM for database operations
- **PostgreSQL** – Relational database
- **Alembic** – Database schema migrations
- **Pydantic** – Data validation and settings management
- **PyJWT** – JWT-based authentication
- **Argon2** – Secure password hashing
- **Uvicorn** – ASGI application server

### Frontend
- **React 19** – Component-based UI library
- **Vite 8** – Frontend build tool and development server
- **JavaScript (ES6+)** – Frontend programming language
- **Tailwind CSS 3** – Utility-first CSS framework
- **React Router 7** – Client-side routing
- **Axios** – HTTP client for API communication

### Database & Migrations
- **PostgreSQL 14+** – Relational database management system
- **SQLAlchemy 2.0** – Database ORM
- **Alembic** – Database migration management
- **Psycopg2** – PostgreSQL database adapter

### Testing
- **Pytest** – Backend testing framework
- **Vitest** – Frontend unit testing framework

### Deployment & Infrastructure
- **Vercel** – Frontend hosting and deployment
- **Render** – Backend API hosting
- **Neon** – Managed PostgreSQL database

### Development Tools
- **Git** – Version control
- **GitHub** – Source code repository
- **Visual Studio Code** – Code editor
- **Postman / Swagger UI** – API testing and documentation


## Prerequisites

- Python 3.11 or higher.
- Node.js 18 or higher.
- PostgreSQL 14 or higher.
- Git.

## Local Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-ticket-booking-system
```

### 2. Backend Setup

```powershell
cd backend

python -m venv venv

.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

### 3. Configure Backend Environment

Create a `.env` file inside the backend directory.

```ini
DATABASE_URL=your_postgresql_connection_string
TEST_DATABASE_URL=your_test_database_connection_string
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
BACKEND_CORS_ORIGINS=http://localhost:5173
```

Never commit actual credentials or secret keys.

### 4. Database Migrations

From the backend directory:

```powershell
python -m alembic upgrade head
```

### 5. Start Backend Server

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 6. Frontend Setup

Open another terminal:

```powershell
cd frontend

npm install
```

Create a `.env` file inside the frontend directory:

```ini
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend URL: http://localhost:5173

## Admin Account Setup

Create an administrator using:

```powershell
cd backend

python scripts/create_admin.py --email admin@example.com --password YOUR_SECURE_PASSWORD
```

Use the configured administrator credentials to access admin functionality.

Do not publish real administrator credentials in this repository.

## Testing

### Backend Tests

```powershell
cd backend

python -m pytest
```

### Frontend Tests

```powershell
cd frontend

npm run test
npm run build
```

## Deployment Architecture

The application uses the following deployment services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

The React frontend communicates with the FastAPI backend through HTTP API requests. The backend connects to the PostgreSQL database for persistent storage.

## Security

- JWT-based authentication.
- Argon2 password hashing.
- Role-based access control.
- Environment-based configuration.
- Protected administrative endpoints.
- Secrets and credentials excluded from version control.

 ## AI Usage & Acknowledgement

AI tools (including ChatGPT) were used as development assistants during this project.

AI assistance was used for:
- Project planning and architecture guidance.
- Understanding technical concepts and implementation approaches.
- Debugging and troubleshooting development issues.
- Reviewing code structure and suggesting improvements.
- Assisting with documentation and test-case preparation.

All AI-generated suggestions and code were reviewed, tested, and adapted as necessary during development. I take responsibility for the final implementation, functionality, and submitted deliverables.

For complete transparency, refer to [`submission/MY_AI_USAGE.md`](submission/MY_AI_USAGE.md) for detailed AI usage documentation.

## Assessment

Developed as part of the Incubyte Event Ticket Booking System assessment.

