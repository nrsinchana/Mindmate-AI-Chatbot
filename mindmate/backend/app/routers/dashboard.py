"""Dashboard statistics route aggregating real PostgreSQL records."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.entities import (
    Conversation,
    JournalEntry,
    MoodEntry,
    User,
    WellnessGoal,
)
from app.schemas.schemas import (
    ConversationSummaryResponse,
    DashboardStatsResponse,
    JournalResponse,
    MoodResponse,
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardStatsResponse:
    """Return real database statistics and recent activity for the authenticated user."""
    now_utc = datetime.now(timezone.utc)
    today_date = now_utc.date()
    week_cutoff = now_utc - timedelta(days=7)

    weekly_moods = db.scalars(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == current_user.id,
            MoodEntry.created_at >= week_cutoff,
        )
        .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
    ).all()

    today_mood = None
    for entry in weekly_moods:
        dt = entry.created_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        if dt.date() == today_date:
            today_mood = MoodResponse.model_validate(entry)
            break

    journal_count = (
        db.scalar(
            select(func.count(JournalEntry.id)).where(
                JournalEntry.user_id == current_user.id
            )
        )
        or 0
    )

    conversations_count = (
        db.scalar(
            select(func.count(Conversation.id)).where(
                Conversation.user_id == current_user.id
            )
        )
        or 0
    )

    goals_total = (
        db.scalar(
            select(func.count(WellnessGoal.id)).where(
                WellnessGoal.user_id == current_user.id
            )
        )
        or 0
    )
    goals_completed = (
        db.scalar(
            select(func.count(WellnessGoal.id)).where(
                WellnessGoal.user_id == current_user.id,
                WellnessGoal.status == "completed",
            )
        )
        or 0
    )

    recent_journals = db.scalars(
        select(JournalEntry)
        .where(JournalEntry.user_id == current_user.id)
        .order_by(desc(JournalEntry.created_at), desc(JournalEntry.id))
        .limit(3)
    ).all()

    recent_convs = db.scalars(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .options(selectinload(Conversation.messages))
        .order_by(desc(Conversation.updated_at), desc(Conversation.id))
        .limit(3)
    ).all()

    conv_summaries: list[ConversationSummaryResponse] = []
    for conv in recent_convs:
        last_msg = conv.messages[-1].content if conv.messages else None
        preview = (
            last_msg[:100] + ("..." if len(last_msg) > 100 else "")
            if last_msg
            else None
        )
        conv_summaries.append(
            ConversationSummaryResponse(
                id=conv.id,
                title=conv.title,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                last_message_preview=preview,
            )
        )

    return DashboardStatsResponse(
        user_name=current_user.full_name,
        today_mood=today_mood,
        weekly_mood_count=len(weekly_moods),
        weekly_mood_entries=[MoodResponse.model_validate(m) for m in weekly_moods],
        journal_count=int(journal_count),
        conversations_count=int(conversations_count),
        goals_total=int(goals_total),
        goals_completed=int(goals_completed),
        goals_pending=max(0, int(goals_total) - int(goals_completed)),
        recent_journals=[JournalResponse.model_validate(j) for j in recent_journals],
        recent_conversations=conv_summaries,
    )
