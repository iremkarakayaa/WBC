from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.db.models import User


def get_by_email(session: Session, email: str) -> User | None:
    return session.query(User).filter(User.email == email.lower().strip()).first()


def get_by_id(session: Session, user_id: int) -> User | None:
    return session.query(User).filter(User.id == user_id).first()


def create_user(
    session: Session,
    name: str,
    email: str,
    hashed_password: str,
) -> User:
    user = User(
        name=name,
        email=email.lower().strip(),
        hashed_password=hashed_password,
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def update_last_login(session: Session, user: User) -> None:
    user.last_login = datetime.now(timezone.utc)
    session.commit()


def list_users(session: Session) -> list[User]:
    return session.query(User).order_by(User.created_at.desc()).all()
