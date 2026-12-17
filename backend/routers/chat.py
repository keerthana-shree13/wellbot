
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from urllib.parse import quote

from motor.motor_asyncio import AsyncIOMotorGridFSBucket
from backend.models.chat import Attachment

from backend.ai import live_response
from backend.auth import get_user, new_id
from backend.db import db, get_database
from backend.medical import REFUSAL, classify_message, fallback_response
from backend.models.chat import (
    ChatResponse,
    Message,
    SendMessageRequest,
    ValidateRequest,
    ValidationResponse,
)
from backend.routers.conversations import as_conversation, owned_conversation

router = APIRouter(tags=["chat"])
MAX_FILE_SIZE = 8 * 1024 * 1024
ALLOWED_TYPES = {"application/pdf", "image/jpeg", "image/png", "image/webp"}
def get_fs():
    return AsyncIOMotorGridFSBucket(get_database())

@router.post("/chat/attachments", response_model=Attachment)
async def upload_attachment(
    conversation_id: str = Form(...),
    file: UploadFile = File(...),
    user: dict = Depends(get_user)
):
    fs = get_fs()
    await owned_conversation(conversation_id, user["id"])

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    content = await file.read(MAX_FILE_SIZE + 1)
    await file.close()

    if not content or len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File must be between 1 byte and 8 MB")

    file_id = new_id()

    await fs.upload_from_stream(
        file.filename or "attachment",
        content,
        metadata={
            "attachment_id": file_id,
            "user_id": user["id"],
            "conversation_id": conversation_id,
            "content_type": file.content_type
        }
    )

    return Attachment(
        id=file_id,
        filename=file.filename or "attachment",
        mime_type=file.content_type,
        size_bytes=len(content)
    )


@router.get("/chat/attachments/{attachment_id}")
async def get_attachment(
    attachment_id: str,
    user: dict = Depends(get_user)
):
    fs=get_fs()
    cursor = fs.find({
        "metadata.attachment_id": attachment_id,
        "metadata.user_id": user["id"]
    })

    files = await cursor.to_list(length=1)

    if not files:
        raise HTTPException(status_code=404, detail="Attachment not found")

    file_doc = files[0]

    await owned_conversation(
        file_doc["metadata"]["conversation_id"],
        user["id"]
    )

    download_stream = await fs.open_download_stream(file_doc["_id"])
    file_data = await download_stream.read()

    return Response(
        content=file_data,
        media_type=file_doc["metadata"]["content_type"],
        headers={
            "Content-Disposition": f"inline; filename*=UTF-8''{quote(file_doc['filename'])}"
        }
    )

@router.post("/chat/validate", response_model=ValidationResponse)
async def validate_message(
    input: ValidateRequest,
    user: dict = Depends(get_user)
):
    del user

    allowed, urgent = classify_message(input.message)

    return ValidationResponse(
        allowed=allowed,
        urgent=urgent,
        refusal=None if allowed else REFUSAL
    )


@router.post("/chat/respond", response_model=ChatResponse)
async def respond(
    input: SendMessageRequest,
    user: dict = Depends(get_user)
):
    fs=get_fs()
    # Retrieve the user's conversation
    doc = await owned_conversation(
        input.conversation_id,
        user["id"]
    )

    # Build recent conversation context
    context = "\n".join(
        f"{item['role']}: {item['content']}"
        for item in doc.get("messages", [])[-8:]
    )

        # Retrieve and validate uploaded attachments
    if len(set(input.attachment_ids)) != len(input.attachment_ids):
        raise HTTPException(status_code=400, detail="Duplicate attachment IDs")

    attachment_metadata = []
    ai_attachments = []

    for attachment_id in input.attachment_ids:
        cursor = fs.find({
            "metadata.attachment_id": attachment_id,
            "metadata.user_id": user["id"],
            "metadata.conversation_id": input.conversation_id
        })

        files = await cursor.to_list(length=1)

        if not files:
            raise HTTPException(
                status_code=404,
                detail="Attachment not found or access denied"
            )

        file_doc = files[0]

        download_stream = await fs.open_download_stream(
            file_doc["_id"]
        )

        file_data = await download_stream.read()

        attachment_metadata.append(
            Attachment(
                id=attachment_id,
                filename=file_doc["filename"],
                mime_type=file_doc["metadata"]["content_type"],
                size_bytes=file_doc["length"]
            )
        )

        ai_attachments.append({
            "data": file_data,
            "mime_type": file_doc["metadata"]["content_type"]
        })

    # Classify using both current message and conversation history
    allowed, urgent = classify_message(
        input.message,
        context
    )

    now = datetime.now(timezone.utc)

    # Save the user's message
    user_message = Message(
        id=new_id(),
        role="user",
        content=input.message.strip(),
        created_at=now,
        urgent=urgent,
        attachments=attachment_metadata
    )
    assistant_text = REFUSAL if not allowed else None
    mode = "refusal" if not allowed else "demo_fallback"

    # Generate AI response
    if allowed:
        assistant_text = await live_response(
            input.message,
            context,
            input.language,
            attachments=ai_attachments
        )
        print("Gemini response length:", len(assistant_text or ""))
        print("Gemini response preview:", repr(assistant_text))

        if assistant_text:
            mode = "live"
        else:
            assistant_text = fallback_response(
                input.message,
                input.language,
                urgent
            )

    # Ensure a response is always available
    assistant_text = assistant_text or fallback_response(
        input.message,
        input.language,
        urgent
    )


    # Save assistant response
    assistant_message = Message(
        id=new_id(),
        role="assistant",
        content=assistant_text,
        created_at=datetime.now(timezone.utc),
        is_fallback=(mode == "demo_fallback"),
        urgent=urgent
    )

    # Update conversation history
    messages = doc.get("messages", []) + [
        user_message.model_dump(),
        assistant_message.model_dump()
    ]

    title = doc.get("title", "New conversation")

    if title == "New conversation":
        title = (
            " ".join(input.message.strip().split())[:48]
            or title
        )

    await db.conversations.update_one(
        {"id": doc["id"]},
        {
            "$set": {
                "messages": messages,
                "title": title,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    # Return updated conversation
    updated = await owned_conversation(
        doc["id"],
        user["id"]
    )

    return ChatResponse(
        conversation=as_conversation(updated),
        assistant_message=assistant_message,
        mode=mode
    )
