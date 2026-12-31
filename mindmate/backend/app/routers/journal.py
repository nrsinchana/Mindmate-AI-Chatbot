"""Daily journal CRUD and search routes."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.entities import JournalEntry, User
from app.schemas.schemas import (
    JournalCreateRequest,
    JournalResponse,
    JournalUpdateRequest,
)

router = APIRouter(prefix="/api/journal", tags=["Journal"])


@router.post("", response_model=JournalResponse, status_code=status.HTTP_201_CREATED)
def create_journal_entry(
    payload: JournalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JournalResponse:
    """Create a new journal entry for the authenticated user."""
    entry = JournalEntry(
        user_id=current_user.id,
        title=payload.title,
        content=payload.content,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return JournalResponse.model_validate(entry)


@router.get("", response_model=list[JournalResponse])
def list_journal_entries(
    q: Optional[str] = Query(default=None, max_length=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[JournalResponse]:
    """List or search journal entries owned by the authenticated user."""
    stmt = select(JournalEntry).where(JournalEntry.user_id == current_user.id)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                JournalEntry.title.ilike(pattern),
                JournalEntry.content.ilike(pattern),
            )
        )
    entries = db.scalars(
        stmt.order_by(desc(JournalEntry.created_at), desc(JournalEntry.id))
    ).all()
    return [JournalResponse.model_validate(e) for e in entries]


@router.put("/{entry_id}", response_model=JournalResponse)
def update_journal_entry(
    entry_id: int,
    payload: JournalUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JournalResponse:
    """Update a journal entry owned by the authenticated user."""
    entry = db.scalar(
        select(JournalEntry).where(
            JournalEntry.id == entry_id,
            JournalEntry.user_id == current_user.id,
        )
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found.",
        )

    if payload.title is not None:
        entry.title = payload.title
    if payload.content is not None:
        entry.content = payload.content
    entry.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(entry)
    return JournalResponse.model_validate(entry)


@router.delete("/{entry_id}", status_code=status.HTTP_200_OK)
def delete_journal_entry(
    entry_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a journal entry owned by the authenticated user."""
    entry = db.scalar(
        select(JournalEntry).where(
            JournalEntry.id == entry_id,
            JournalEntry.user_id == current_user.id,
        )
    )
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found.",
        )

    db.delete(entry)
    db.commit()
    return {"message": "Journal entry deleted successfully."}
