"""Pydantic request and response schemas for MindMate."""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

MoodType = Literal["Very Happy", "Happy", "Neutral", "Sad", "Stressed", "Anxious"]
GoalStatusType = Literal["active", "completed"]


class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Password must include at least one letter and one number.")
        return v


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    allow_ai_mood_context: bool
    created_at: datetime
    updated_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    email: Optional[EmailStr] = None
    allow_ai_mood_context: Optional[bool] = None
    current_password: Optional[str] = Field(default=None, min_length=1, max_length=128)
    new_password: Optional[str] = Field(default=None, min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_optional_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("New password must include at least one letter and one number.")
        return v


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: Optional[int] = Field(default=None, gt=0)

    @field_validator("message")
    @classmethod
    def strip_message(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        return cleaned


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime


class ConversationSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    last_message_preview: Optional[str] = None


class ConversationDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageResponse]


class ConversationTitleUpdateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)

    @field_validator("title")
    @classmethod
    def clean_title(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Conversation title cannot be empty.")
        return cleaned


class ChatResponse(BaseModel):
    conversation: ConversationSummaryResponse
    user_message: MessageResponse
    assistant_message: MessageResponse
    crisis_detected: bool = False


class MoodCreateRequest(BaseModel):
    mood: MoodType
    note: Optional[str] = Field(default=None, max_length=1000)

    @field_validator("note")
    @classmethod
    def clean_note(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned or None


class MoodUpdateRequest(BaseModel):
    mood: Optional[MoodType] = None
    note: Optional[str] = Field(default=None, max_length=1000)

    @field_validator("note")
    @classmethod
    def clean_optional_note(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned or None


class MoodResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    mood: MoodType
    note: Optional[str]
    created_at: datetime


class MoodSummaryResponse(BaseModel):
    today_mood: Optional[MoodResponse]
    entries: list[MoodResponse]
    distribution: dict[str, int]


class JournalCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)

    @field_validator("title", "content")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class JournalUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    content: Optional[str] = Field(default=None, min_length=1, max_length=10000)

    @field_validator("title", "content")
    @classmethod
    def strip_optional_text(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class JournalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime


class GoalCreateRequest(BaseModel):
    goal: str = Field(..., min_length=2, max_length=255)

    @field_validator("goal")
    @classmethod
    def clean_goal(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Goal must be at least 2 characters.")
        return cleaned


class GoalUpdateRequest(BaseModel):
    goal: Optional[str] = Field(default=None, min_length=2, max_length=255)
    status: Optional[GoalStatusType] = None

    @field_validator("goal")
    @classmethod
    def clean_optional_goal(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Goal must be at least 2 characters.")
        return cleaned


class GoalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    goal: str
    status: GoalStatusType
    created_at: datetime
    updated_at: datetime


class DashboardStatsResponse(BaseModel):
    user_name: str
    today_mood: Optional[MoodResponse] = None
    weekly_mood_count: int
    weekly_mood_entries: list[MoodResponse]
    journal_count: int
    conversations_count: int
    goals_total: int
    goals_completed: int
    goals_pending: int
    recent_journals: list[JournalResponse]
    recent_conversations: list[ConversationSummaryResponse]


class RecommendationItem(BaseModel):
    id: str
    category: str
    title: str
    description: str
    duration: str
    reason: str


class RecommendationsResponse(BaseModel):
    disclaimer: str
    based_on_mood: Optional[str] = None
    active_goals_count: int
    items: list[RecommendationItem]
