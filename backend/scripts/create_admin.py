"""Create an administrator account securely.

Usage (from backend/):
    python scripts/create_admin.py --email admin@example.com --password 'StrongPass123'

Or via environment variables:
    ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='StrongPass123' python scripts/create_admin.py

The script refuses to create a duplicate account and never logs the password.
"""

import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings
from app.core.security import hash_password
from app.database.session import SessionLocal
from app.repositories.user_repository import UserRepository


def main() -> int:
    parser = argparse.ArgumentParser(description="Create an admin user.")
    parser.add_argument("--email", default=os.getenv("ADMIN_EMAIL"))
    parser.add_argument("--password", default=os.getenv("ADMIN_PASSWORD"))
    args = parser.parse_args()

    if not args.email or not args.password:
        print("Error: --email and --password (or ADMIN_EMAIL/ADMIN_PASSWORD) are required.", file=sys.stderr)
        return 2
    if len(args.password) < 8:
        print("Error: password must be at least 8 characters.", file=sys.stderr)
        return 2

    db = SessionLocal()
    try:
        repo = UserRepository(db)
        existing = repo.get_by_email(args.email)
        if existing is not None:
            if existing.role == "admin":
                print(f"Admin account already exists for {args.email}; no changes made.")
                return 0
            print(f"A non-admin account already exists for {args.email}; refusing to escalate.", file=sys.stderr)
            return 1
        user = repo.create(email=args.email, hashed_password=hash_password(args.password), role="admin")
        db.commit()
        print(f"Created admin account: {user.email} (id={user.id})")
        return 0
    except Exception as exc:  # pragma: no cover - defensive
        db.rollback()
        print(f"Error creating admin: {exc}", file=sys.stderr)
        return 1
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())
