"""AI Chatbot and conversation history routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_current_user
from app.core.rate_limit import chat_rate_limiter
from app.database import get_db
from app.models.entities import Conversation, Message, MoodEntry, User
from app.schemas.schemas import (
    ChatRequest,
    ChatResponse,
    ConversationDetailResponse,
    ConversationSummaryResponse,
    ConversationTitleUpdateRequest,
    MessageResponse,
)
from app.services.ai_service import AIServiceError, generate_wellness_reply

router = APIRouter(prefix="/api", tags=["Chat"])


def _build_title(text: str) -> str:
    cleaned = " ".join(text.strip().split())
    return cleaned[:60] + ("..." if len(cleaned) > 60 else "")


@router.post("/chat", response_model=ChatResponse)
async def send_chat_message(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChatResponse:
    """Send a message to MindMate AI and persist both turns in PostgreSQL."""
    chat_rate_limiter.check(current_user.id)

    if payload.conversation_id is not None:
        conversation = db.scalar(
            select(Conversation).where(
                Conversation.id == payload.conversation_id,
                Conversation.user_id == current_user.id,
            )
        )
        if conversation is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found.",
            )
        recent_messages = list(db.scalars(
            select(Message)
            .where(Message.conversation_id == conversation.id)
            .order_by(desc(Message.created_at), desc(Message.id))
            .limit(12)
        ).all())
        recent_messages.reverse()
        history = [(m.role, m.content) for m in recent_messages]
    else:
        conversation = Conversation(
            user_id=current_user.id,
            title=_build_title(payload.message),
        )
        db.add(conversation)
        db.flush()
        history = []

    recent_mood: str | None = None
    if current_user.allow_ai_mood_context:
        latest_mood_entry = db.scalar(
            select(MoodEntry)
            .where(MoodEntry.user_id == current_user.id)
            .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
            .limit(1)
        )
        if latest_mood_entry is not None:
            recent_mood = latest_mood_entry.mood

    try:
        reply_text, crisis_detected = await generate_wellness_reply(
            history=history,
            latest_user_message=payload.message,
            recent_mood=recent_mood,
        )
    except AIServiceError as exc:
        db.rollback()
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    user_msg = Message(
        conversation_id=conversation.id,
        role="user",
        content=payload.message,
    )
    assistant_msg = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=reply_text,
    )
    conversation.updated_at = datetime.now(timezone.utc)

    db.add_all([user_msg, assistant_msg])
    db.commit()
    db.refresh(conversation)
    db.refresh(user_msg)
    db.refresh(assistant_msg)

    preview = assistant_msg.content[:100] + ("..." if len(assistant_msg.content) > 100 else "")
    summary = ConversationSummaryResponse(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        last_message_preview=preview,
    )

    return ChatResponse(
        conversation=summary,
        user_message=MessageResponse.model_validate(user_msg),
        assistant_message=MessageResponse.model_validate(assistant_msg),
        crisis_detected=crisis_detected,
    )


@router.get("/conversations", response_model=list[ConversationSummaryResponse])
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ConversationSummaryResponse]:
    """List all conversations belonging to the authenticated user."""
    conversations = db.scalars(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .options(selectinload(Conversation.messages))
        .order_by(desc(Conversation.updated_at), desc(Conversation.id))
    ).all()

    results: list[ConversationSummaryResponse] = []
    for conv in conversations:
        last_msg = conv.messages[-1].content if conv.messages else None
        preview = (
            last_msg[:100] + ("..." if len(last_msg) > 100 else "")
            if last_msg
            else None
        )
        results.append(
            ConversationSummaryResponse(
                id=conv.id,
                title=conv.title,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                last_message_preview=preview,
            )
        )
    return results


@router.get("/conversations/{conversation_id}", response_model=ConversationDetailResponse)
def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ConversationDetailResponse:
    """Retrieve a single conversation and its full message history."""
    conversation = db.scalar(
        select(Conversation)
        .where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id,
        )
        .options(selectinload(Conversation.messages))
    )
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )
    return ConversationDetailResponse.model_validate(conversation)


@router.patch("/conversations/{conversation_id}", response_model=ConversationSummaryResponse)
def update_conversation_title(
    conversation_id: int,
    payload: ConversationTitleUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ConversationSummaryResponse:
    """Update a conversation's title for the authenticated user."""
    conversation = db.scalar(
        select(Conversation)
        .where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id,
        )
        .options(selectinload(Conversation.messages))
    )
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    conversation.title = payload.title
    conversation.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(conversation)

    last_msg = conversation.messages[-1].content if conversation.messages else None
    preview = last_msg[:100] + ("..." if len(last_msg) > 100 else "") if last_msg else None
    return ConversationSummaryResponse(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        last_message_preview=preview,
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_200_OK)
def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a conversation and all its messages for the authenticated user."""
    conversation = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id,
        )
    )
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    db.delete(conversation)
    db.commit()
    return {"message": "Conversation deleted successfully."}
