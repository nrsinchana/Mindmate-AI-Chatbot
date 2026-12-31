"""Personalized general wellness recommendation generator based on real DB records."""

from app.schemas.schemas import RecommendationItem, RecommendationsResponse

WELLNESS_DISCLAIMER = (
    "These suggestions are general student wellness practices for everyday stress and habit building. "
    "They are not medical advice, diagnosis, or treatment."
)

MOOD_SUGGESTIONS: dict[str, list[dict[str, str]]] = {
    "Stressed": [
        {
            "id": "box-breathing",
            "category": "Breathing Exercise",
            "title": "4-4-4-4 Box Breathing Reset",
            "description": "Inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4. Repeat for 4 cycles to calm your nervous system before studying.",
            "duration": "3 min",
        },
        {
            "id": "pomodoro-sprint",
            "category": "Study Break",
            "title": "25/5 Focused Study Sprint",
            "description": "Pick just one small task, work for 25 minutes with notifications silenced, then step away from your desk for 5 minutes.",
            "duration": "30 min",
        },
    ],
    "Anxious": [
        {
            "id": "grounding-54321",
            "category": "Mindfulness Exercise",
            "title": "5-4-3-2-1 Sensory Grounding",
            "description": "Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste to bring attention back to the present.",
            "duration": "4 min",
        },
        {
            "id": "brain-dump-journal",
            "category": "Journaling",
            "title": "Worry Brain-Dump",
            "description": "Write down every racing thought in your journal without editing, then circle only the one item you can act on today.",
            "duration": "7 min",
        },
    ],
    "Sad": [
        {
            "id": "gentle-walk",
            "category": "Short Walk",
            "title": "10-Minute Sunlight Walk",
            "description": "Step outside for a slow, phone-free walk. Fresh air and daylight can gently lift low energy without any pressure.",
            "duration": "10 min",
        },
        {
            "id": "self-compassion-note",
            "category": "Journaling",
            "title": "Write a Kind Note to Yourself",
            "description": "Write 3 sentences you would say to a close friend going through the same day you are having.",
            "duration": "5 min",
        },
    ],
    "Neutral": [
        {
            "id": "sleep-wind-down",
            "category": "Sleep Hygiene",
            "title": "Screen-Free Wind-Down",
            "description": "Dim your room lights and put your phone across the room 30 minutes before bed to protect deep rest.",
            "duration": "30 min",
        },
        {
            "id": "mindful-stretch",
            "category": "Study Break",
            "title": "Neck & Shoulder Release",
            "description": "Roll your shoulders back 10 times, stretch your neck gently side-to-side, and drink a full glass of water.",
            "duration": "3 min",
        },
    ],
    "Happy": [
        {
            "id": "gratitude-anchor",
            "category": "Journaling",
            "title": "Capture Today's Win",
            "description": "Jot down one thing that went well today and why it mattered, so you can revisit it on tougher weeks.",
            "duration": "5 min",
        },
        {
            "id": "consistent-sleep",
            "category": "Sleep Hygiene",
            "title": "Lock In Tonight's Bedtime",
            "description": "Keep your sleep and wake times steady tonight to carry today's positive momentum into tomorrow.",
            "duration": "Tonight",
        },
    ],
    "Very Happy": [
        {
            "id": "share-gratitude",
            "category": "Mindfulness Exercise",
            "title": "Savor & Share Good Energy",
            "description": "Take a quiet minute to appreciate what energized you today, or send an encouraging message to a classmate.",
            "duration": "5 min",
        },
        {
            "id": "brisk-walk",
            "category": "Short Walk",
            "title": "Energizing Campus Walk",
            "description": "Take a brisk 15-minute walk with your favorite playlist to celebrate your progress and clear your head.",
            "duration": "15 min",
        },
    ],
}

GOAL_SUGGESTIONS: list[tuple[str, dict[str, str]]] = [
    (
        "sleep",
        {
            "id": "goal-sleep-routine",
            "category": "Sleep Hygiene",
            "title": "Consistent Caffeine Cutoff",
            "description": "Avoid coffee or energy drinks 8 hours before your target bedtime to improve sleep quality.",
            "duration": "Daily habit",
        },
    ),
    (
        "stress",
        {
            "id": "goal-stress-breath",
            "category": "Breathing Exercise",
            "title": "Extended-Exhale Breathing",
            "description": "Breathe in for 4 seconds and exhale slowly for 6 seconds for 2 minutes between study blocks.",
            "duration": "2 min",
        },
    ),
    (
        "focus",
        {
            "id": "goal-focus-break",
            "category": "Study Break",
            "title": "Single-Tab Study Block",
            "description": "Close extra browser tabs, set a 25-minute timer, and reward yourself with a 5-minute stretch break.",
            "duration": "25 min",
        },
    ),
    (
        "journal",
        {
            "id": "goal-journal-evening",
            "category": "Journaling",
            "title": "Evening 3-Line Check-In",
            "description": "Write 3 short lines before bed: one challenge, one small win, and one priority for tomorrow.",
            "duration": "5 min",
        },
    ),
]


def build_recommendations(
    latest_mood: str | None,
    active_goals: list[str],
) -> RecommendationsResponse:
    """Build personalized recommendations from the user's latest mood and active goals."""
    items: list[RecommendationItem] = []
    seen_ids: set[str] = set()

    mood_key = latest_mood if latest_mood in MOOD_SUGGESTIONS else "Neutral"
    mood_reason = (
        f"Suggested because your recent mood check-in was '{latest_mood}'."
        if latest_mood
        else "A balanced starter practice while you build your mood history."
    )

    for entry in MOOD_SUGGESTIONS[mood_key]:
        if entry["id"] not in seen_ids:
            seen_ids.add(entry["id"])
            items.append(RecommendationItem(**entry, reason=mood_reason))

    for goal_text in active_goals:
        lowered = goal_text.lower()
        matched = False
        for keyword, template in GOAL_SUGGESTIONS:
            if keyword in lowered and template["id"] not in seen_ids:
                seen_ids.add(template["id"])
                items.append(
                    RecommendationItem(
                        **template,
                        reason=f"Aligned with your active goal: \"{goal_text}\".",
                    )
                )
                matched = True
        if not matched and len(items) < 6:
            custom_id = f"goal-walk-{abs(hash(goal_text)) % 10000}"
            if custom_id not in seen_ids:
                seen_ids.add(custom_id)
                items.append(
                    RecommendationItem(
                        id=custom_id,
                        category="Mindfulness Exercise",
                        title="Micro-Step Progress Check",
                        description=f"Spend 10 calm minutes taking one small, manageable step toward \"{goal_text}\".",
                        duration="10 min",
                        reason=f"Tailored to your active goal: \"{goal_text}\".",
                    )
                )

    # Ensure a rich baseline of at least 4 varied recommendations
    for fallback in MOOD_SUGGESTIONS["Stressed"] + MOOD_SUGGESTIONS["Neutral"]:
        if len(items) >= 5:
            break
        if fallback["id"] not in seen_ids:
            seen_ids.add(fallback["id"])
            items.append(
                RecommendationItem(
                    **fallback,
                    reason="Recommended everyday student wellness habit.",
                )
            )

    return RecommendationsResponse(
        disclaimer=WELLNESS_DISCLAIMER,
        based_on_mood=latest_mood,
        active_goals_count=len(active_goals),
        items=items,
    )
