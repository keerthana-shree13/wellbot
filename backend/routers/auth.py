from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response

from backend.auth import SESSION_COOKIE, create_access_token, get_user, hash_password, public_user, verify_password
from backend.db import db

from backend.models.auth import AuthResponse, LoginRequest, RegisterRequest, UserPublic

router = APIRouter(prefix="/auth", tags=["auth"])


def set_session(response: Response, user_id: str) -> None:
    response.set_cookie(
        key=SESSION_COOKIE,
        value=create_access_token(user_id),
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/",
    )


@router.post("/register", response_model=AuthResponse)
async def register(input: RegisterRequest, response: Response):
    email = input.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="An account with that email already exists")
    now = datetime.now(timezone.utc)
    user = {
        "id": __import__("uuid").uuid4().hex,
        "name": input.name.strip(),
        "email": email,
        "password_hash": hash_password(input.password),
        "avatar_url": None,
        "created_at": now,
        "settings": {"theme": "light", "language": "English", "voice_enabled": True, "notifications_enabled": True},
    }
    await db.users.insert_one(user)
    set_session(response, user["id"])
    return AuthResponse(user=public_user(user))


@router.post("/login", response_model=AuthResponse)
async def login(input: LoginRequest, response: Response):
    user = await db.users.find_one({"email": input.email.lower()})
    if not user or not verify_password(input.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    set_session(response, user["id"])
    return AuthResponse(user=public_user(user))


@router.post("/logout", status_code=204)
async def logout(response: Response):
    response.delete_cookie(SESSION_COOKIE)


@router.get("/me", response_model=UserPublic)
async def me(user: dict = Depends(get_user)):
    return public_user(user)
