
from getpass import getpass

from app.database.session import SessionLocal
from app.services.auth_service import AuthService
from app.repositories.user_repository import UserRepository


def create_admin():
    email = input("Enter admin email: ").strip().lower()
    password = getpass("Enter admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if password != confirm_password:
        print("Passwords do not match!")
        return

    db = SessionLocal()

    try:
        repo = UserRepository(db)

        existing_user = repo.get_by_email(email)

        if existing_user:
            print(f"Account already exists with role: {existing_user.role}")
            return

        from app.core.security import hash_password

        admin = repo.create(
            email=email,
            hashed_password=hash_password(password),
            role="admin"
        )

        db.commit()

        print("\nAdmin account created successfully!")
        print("Email:", admin.email)
        print("Role:", admin.role)

    except Exception as e:
        db.rollback()
        print("Error:", e)

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
