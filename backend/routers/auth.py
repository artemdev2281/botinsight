from datetime import UTC, datetime
from secrets import token_urlsafe

from fastapi import APIRouter, Depends, HTTPException, Response
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

import crud
from database import get_db
from models import User
from routers.helpers import get_current_user
from schemas import AccessToken, LoginRequest, RefreshRequest, TokenPair, UserCreate, UserRead
from security import REFRESH_TOKEN_TTL, create_access_token, hash_refresh_token

router = APIRouter(prefix="/auth", tags=["Auth"])
password_hasher = PasswordHash.recommended()
DUMMY_PASSWORD_HASH = password_hasher.hash(token_urlsafe(32))


@router.post("/register", response_model=UserRead, status_code=201)
def register(data: UserCreate, db: Session = Depends(get_db)):
    password_hash = password_hasher.hash(data.password)
    return crud.create_user(db, data.name, data.email, password_hash)


@router.post("/login", response_model=TokenPair)
def login(data: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, data.email)
    stored_hash = user.password_hash if user is not None else DUMMY_PASSWORD_HASH
    password_matches = password_hasher.verify(data.password, stored_hash)
    if user is None or not password_matches:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token(user.id)
    refresh_token = token_urlsafe(32)
    crud.save_refresh_token(
        db,
        user_id=user.id,
        token_hash=hash_refresh_token(refresh_token),
        expires_at=datetime.now(UTC) + REFRESH_TOKEN_TTL,
    )
    response.headers["Cache-Control"] = "no-store"
    return TokenPair(access_token=access_token, refresh_token=refresh_token)


@router.post("/refresh", response_model=AccessToken)
def refresh(data: RefreshRequest, response: Response, db: Session = Depends(get_db)):
    token_hash = hash_refresh_token(data.refresh_token)
    saved_token = crud.get_refresh_token(db, token_hash)
    if saved_token is None or saved_token.expires_at <= datetime.now(UTC):
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    response.headers["Cache-Control"] = "no-store"
    return AccessToken(access_token=create_access_token(saved_token.user_id))


@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/logout", status_code=204)
def logout(data: RefreshRequest, db: Session = Depends(get_db)):
    crud.revoke_refresh_token(db, hash_refresh_token(data.refresh_token))
    return Response(status_code=204)
