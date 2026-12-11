from fastapi import APIRouter, Depends, Response

from backend.auth import get_user, public_user
from backend.db import db
from backend.models.chat import UpdateProfileRequest, UpdateSettingsRequest, UserSettings

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/profile")
async def profile(user: dict = Depends(get_user)):
    return public_user(user)


@router.put("/profile")
async def update_profile(input: UpdateProfileRequest, user: dict = Depends(get_user)):
    await db.users.update_one({"id": user["id"]}, {"$set": {"name": input.name.strip(), "avatar_url": input.avatar_url}})
    return public_user({**user, "name": input.name.strip(), "avatar_url": input.avatar_url})


@router.get("/settings", response_model=UserSettings)
async def settings(user: dict = Depends(get_user)):
    return UserSettings(**user.get("settings", {}))


@router.put("/settings", response_model=UserSettings)
async def update_settings(input: UpdateSettingsRequest, user: dict = Depends(get_user)):
    settings = {**UserSettings(**user.get("settings", {})).model_dump(), **input.model_dump(exclude_none=True)}
    await db.users.update_one({"id": user["id"]}, {"$set": {"settings": settings}})
    return UserSettings(**settings)


@router.delete("/account", status_code=204)
async def delete_account(user: dict = Depends(get_user), response: Response = None):
    await db.conversations.delete_many({"user_id": user["id"]})
    await db.users.delete_one({"id": user["id"]})
    if response:
        response.delete_cookie("wellbot_session")
