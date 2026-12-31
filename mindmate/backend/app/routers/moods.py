"""Mood tracking routes."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.entities import MoodEntry, User, VALID_MOODS
from app.schemas.schemas import (
    MoodCreateRequest,
    MoodResponse,
    MoodSummaryResponse,
    MoodUpdateRequest,
)

router = APIRouter(prefix="/api/moods", tags=["Moods"])


def _build_mood_summary(entries: list[MoodEntry]) -> MoodSummaryResponse:
    now_utc = datetime.now(timezone.utc)
    today_date = now_utc.date()

    today_mood = None
    distribution: dict[str, int] = {mood: 0 for mood in VALID_MOODS}

    for entry in entries:
        distribution[entry.mood] = distribution.get(entry.mood, 0) + 1
        created_dt = entry.created_at
        if created_dt.tzinfo is None:
            created_dt = created_dt.replace(tzinfo=timezone.utc)
        if today_mood is None and created_dt.date() == today_date:
            today_mood = MoodResponse.model_validate(entry)

    return MoodSummaryResponse(
        today_mood=today_mood,
        entries=[MoodResponse.model_validate(e) for e in entries],
        distribution=distribution,
    )


@router.post("", response_model=MoodResponse, status_code=status.HTTP_201_CREATED)
def create_mood(
    payload: MoodCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MoodResponse:
    """Record a new mood check-in for the authenticated user."""
    entry = MoodEntry(
        user_id=current_user.id,
        mood=payload.mood,
        note=payload.note,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return MoodResponse.model_validate(entry)


@router.get("", response_model=MoodSummaryResponse)
def list_moods(
    days: int = Query(default=30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MoodSummaryResponse:
    """Retrieve mood entries and distribution for the past N days (default 30)."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    entries = db.scalars(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == current_user.id,
            MoodEntry.created_at >= cutoff,
        )
        .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
    ).all()
    return _build_mood_summary(list(entries))


@router.get("/weekly", response_model=MoodSummaryResponse)
def get_weekly_moods(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MoodSummaryResponse:
    """Retrieve mood entries and distribution for the past 7 days."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    entries = db.scalars(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == current_user.id,
            MoodEntry.created_at >= cutoff,
        )
        .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
    ).all()
    return _build_mood_summary(list(entries))


@router.get("/monthly", response_model=MoodSummaryResponse)
def get_monthly_moods(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MoodSummaryResponse:
    """Retrieve mood entries and distribution for the past 30 days."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=30)
    entries = db.scalars(
        select(MoodEntry)
        .where(
            MoodEntry.user_id == current_user.id,
            MoodEntry.created_at >= cutoff,
        )
        .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
    ).all()
    return _build_mood_summary(list(entries))


@router.put("/{mood_id}", response_model=MoodResponse)
def update_mood(
    mood_id: int,
    payload: MoodUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MoodResponse:
    """Update a mood entry owned by the authenticated user."""
    entry = db.scalar(
        select(MoodEntry).where(
            MoodEntry.id == mood_id,
            MoodEntry.user_id == current_user.id,
        )
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mood entry not found.",
        )

    if payload.mood is not None:
        entry.mood = payload.mood
    if "note" in payload.model_fields_set:
        entry.note = payload.note

    db.commit()
    db.refresh(entry)
    return MoodResponse.model_validate(entry)


@router.delete("/{mood_id}", status_code=status.HTTP_200_OK)
def delete_mood(
    mood_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a specific mood entry owned by the authenticated user."""
    entry = db.scalar(
        select(MoodEntry).where(
            MoodEntry.id == mood_id,
            MoodEntry.user_id == current_user.id,
        )
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mood entry not found.",
        )
    db.delete(entry)
    db.commit()
    return {"message": "Mood entry deleted successfully."}
