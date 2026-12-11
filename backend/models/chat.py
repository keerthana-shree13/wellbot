from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

class Attachment(BaseModel):
    id: str
    filename: str
    mime_type: str
    size_bytes: int

class Message(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime
    is_fallback: bool = False
    urgent: bool = False
    attachments: list[Attachment] = Field(default_factory=list)

class ConversationSummary(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0


class Conversation(ConversationSummary):
    messages: list[Message] = []


class CreateConversationRequest(BaseModel):
    title: str = Field(default="New conversation", min_length=1, max_length=120)


class RenameConversationRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)


class SendMessageRequest(BaseModel):
    conversation_id: str
    message: str = Field(min_length=1, max_length=5000)
    language: str = Field(default="English", max_length=32)
    attachment_ids: list[str] = Field(default_factory=list, max_length=5)

class ChatResponse(BaseModel):
    conversation: Conversation
    assistant_message: Message
    mode: Literal["live", "demo_fallback", "refusal"]


class ValidateRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


class ValidationResponse(BaseModel):
    allowed: bool
    urgent: bool
    refusal: str | None = None


class UserSettings(BaseModel):
    theme: Literal["light", "dark", "system"] = "light"
    language: str = "English"
    voice_enabled: bool = True
    notifications_enabled: bool = True


class UpdateSettingsRequest(BaseModel):
    theme: Literal["light", "dark", "system"] | None = None
    language: str | None = Field(default=None, max_length=32)
    voice_enabled: bool | None = None
    notifications_enabled: bool | None = None


class UpdateProfileRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    avatar_url: str | None = Field(default=None, max_length=500)
