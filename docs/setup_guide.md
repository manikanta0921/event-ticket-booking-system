# Setup Guide

See README.md for full setup. Summary:

1. Create PostgreSQL user/databases.
2. Configure `backend/.env` and `frontend/.env`.
3. Install backend deps: `pip install -r requirements.txt`.
4. Run migrations: `alembic upgrade head`.
5. Start backend: `uvicorn app.main:app`.
6. Install frontend deps: `npm install`.
7. Start frontend: `npm run dev`.