from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from backend.auth import get_user, new_id
from backend.db import db
from backend.models.chat import Conversation, ConversationSummary, CreateConversationRequest, Message, RenameConversationRequest

router = APIRouter(tags=["conversations"])


def as_message(item: dict) -> Message:
    return Message(**item)


def as_conversation(doc: dict) -> Conversation:
    messages = [as_message(item) for item in doc.get("messages", [])]
    return Conversation(id=doc["id"], title=doc["title"], created_at=doc["created_at"], updated_at=doc["updated_at"], message_count=len(messages), messages=messages)


@router.get("/conversations", response_model=list[ConversationSummary])
async def list_conversations(user: dict = Depends(get_user)):
    docs = await db.conversations.find({"user_id": user["id"]}).sort("updated_at", -1).to_list(100)
    return [ConversationSummary(id=d["id"], title=d["title"], created_at=d["created_at"], updated_at=d["updated_at"], message_count=len(d.get("messages", []))) for d in docs]


@router.post("/conversations", response_model=Conversation)
async def create_conversation(input: CreateConversationRequest, user: dict = Depends(get_user)):
    now = datetime.now(timezone.utc)
    doc = {"id": new_id(), "user_id": user["id"], "title": input.title.strip(), "created_at": now, "updated_at": now, "messages": []}
    await db.conversations.insert_one(doc)
    return as_conversation(doc)


async def owned_conversation(conversation_id: str, user_id: str) -> dict:
    doc = await db.conversations.find_one({"id": conversation_id, "user_id": user_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return doc


@router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str, user: dict = Depends(get_user)):
    return as_conversation(await owned_conversation(conversation_id, user["id"]))


@router.put("/conversations/{conversation_id}", response_model=ConversationSummary)
async def rename_conversation(conversation_id: str, input: RenameConversationRequest, user: dict = Depends(get_user)):
    now = datetime.now(timezone.utc)
    await owned_conversation(conversation_id, user["id"])
    await db.conversations.update_one({"id": conversation_id, "user_id": user["id"]}, {"$set": {"title": input.title.strip(), "updated_at": now}})
    doc = await owned_conversation(conversation_id, user["id"])
    return ConversationSummary(id=doc["id"], title=doc["title"], created_at=doc["created_at"], updated_at=doc["updated_at"], message_count=len(doc.get("messages", [])))


@router.delete("/conversations/{conversation_id}", status_code=204)
async def delete_conversation(conversation_id: str, user: dict = Depends(get_user)):
    result = await db.conversations.delete_one({"id": conversation_id, "user_id": user["id"]})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="Conversation not found")
