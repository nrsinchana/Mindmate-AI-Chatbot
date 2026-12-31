"""Wellness goals CRUD routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.entities import User, WellnessGoal
from app.schemas.schemas import GoalCreateRequest, GoalResponse, GoalUpdateRequest

router = APIRouter(prefix="/api/goals", tags=["Wellness Goals"])


@router.post("", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
def create_goal(
    payload: GoalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GoalResponse:
    """Create a new wellness goal for the authenticated user."""
    goal = WellnessGoal(
        user_id=current_user.id,
        goal=payload.goal,
        status="active",
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return GoalResponse.model_validate(goal)


@router.get("", response_model=list[GoalResponse])
def list_goals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[GoalResponse]:
    """List all wellness goals for the authenticated user."""
    goals = db.scalars(
        select(WellnessGoal)
        .where(WellnessGoal.user_id == current_user.id)
        .order_by(desc(WellnessGoal.created_at), desc(WellnessGoal.id))
    ).all()
    return [GoalResponse.model_validate(g) for g in goals]


@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal(
    goal_id: int,
    payload: GoalUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GoalResponse:
    """Update a wellness goal owned by the authenticated user."""
    goal = db.scalar(
        select(WellnessGoal).where(
            WellnessGoal.id == goal_id,
            WellnessGoal.user_id == current_user.id,
        )
    )
    if goal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wellness goal not found.",
        )

    if payload.goal is not None:
        goal.goal = payload.goal
    if payload.status is not None:
        goal.status = payload.status
    goal.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(goal)
    return GoalResponse.model_validate(goal)


@router.delete("/{goal_id}", status_code=status.HTTP_200_OK)
def delete_goal(
    goal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a wellness goal owned by the authenticated user."""
    goal = db.scalar(
        select(WellnessGoal).where(
            WellnessGoal.id == goal_id,
            WellnessGoal.user_id == current_user.id,
        )
    )
    if goal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wellness goal not found.",
        )

    db.delete(goal)
    db.commit()
    return {"message": "Wellness goal deleted successfully."}
