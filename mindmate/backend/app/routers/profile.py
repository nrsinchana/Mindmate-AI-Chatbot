"""Profile, password change, privacy settings, and account deletion routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.security import hash_password, verify_password
from app.database import get_db
from app.models.entities import User
from app.schemas.schemas import ProfileUpdateRequest, UserResponse

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.put("", response_model=UserResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    """Update user profile, privacy settings, or password."""
    if payload.full_name is not None:
        current_user.full_name = payload.full_name

    if payload.email is not None:
        normalized_email = payload.email.lower().strip()
        if normalized_email != current_user.email:
            existing = db.scalar(select(User).where(User.email == normalized_email))
            if existing is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Another account is already using this email.",
                )
            current_user.email = normalized_email

    if payload.allow_ai_mood_context is not None:
        current_user.allow_ai_mood_context = payload.allow_ai_mood_context

    if payload.new_password is not None:
        if not payload.current_password or not verify_password(
            payload.current_password, current_user.hashed_password
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect.",
            )
        current_user.hashed_password = hash_password(payload.new_password)

    current_user.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.delete("", status_code=status.HTTP_200_OK)
def delete_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Permanently delete the user account and all cascade-associated data."""
    db.delete(current_user)
    db.commit()
    return {"message": "Your account and all associated data have been permanently deleted."}
