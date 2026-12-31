"""Personalized wellness recommendations route."""

from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.entities import MoodEntry, User, WellnessGoal
from app.schemas.schemas import RecommendationsResponse
from app.services.recommendation_service import build_recommendations

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations"])


@router.get("", response_model=RecommendationsResponse)
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RecommendationsResponse:
    """Generate personalized general wellness suggestions from real mood and goal data."""
    latest_mood = db.scalar(
        select(MoodEntry)
        .where(MoodEntry.user_id == current_user.id)
        .order_by(desc(MoodEntry.created_at), desc(MoodEntry.id))
        .limit(1)
    )
    active_goals = db.scalars(
        select(WellnessGoal.goal)
        .where(
            WellnessGoal.user_id == current_user.id,
            WellnessGoal.status == "active",
        )
        .order_by(desc(WellnessGoal.created_at))
    ).all()

    return build_recommendations(
        latest_mood=latest_mood.mood if latest_mood else None,
        active_goals=list(active_goals),
    )
