import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.db import user_repository
from app.schemas.auth import LoginRequest, LoginResponse, RegisterRequest, UserResponse
from app.utils.security import hash_password, verify_password

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=UserResponse, status_code=201)
def register(body: RegisterRequest, db: Session = Depends(get_db)) -> UserResponse:
    if user_repository.get_by_email(db, body.email):
        raise HTTPException(status_code=409, detail="Bu e-posta adresi zaten kayıtlı.")
    user = user_repository.create_user(
        session=db,
        name=body.name,
        email=body.email,
        hashed_password=hash_password(body.password),
    )
    logger.info("Yeni kullanıcı kaydedildi: %s (%s)", user.email, user.role)
    return UserResponse.model_validate(user)


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    user = user_repository.get_by_email(db, body.email)
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="E-posta veya şifre hatalı.")
    user_repository.update_last_login(db, user)
    logger.info("Giriş yapıldı: %s", user.email)
    return LoginResponse(
        user=UserResponse.model_validate(user),
        message="Giriş başarılı.",
    )


@router.get("/users", response_model=list[UserResponse])
def list_users(db: Session = Depends(get_db)) -> list[UserResponse]:
    users = user_repository.list_users(db)
    return [UserResponse.model_validate(u) for u in users]
