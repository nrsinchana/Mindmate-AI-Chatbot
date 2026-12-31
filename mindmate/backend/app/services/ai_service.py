"""Dedicated AI service integrating Google Gemini with crisis-safety guardrails."""

import asyncio
import re
from typing import Sequence

from google import genai
from google.genai.errors import APIError

from app.core.config import get_settings

CRISIS_PATTERNS = [
    r"\bsuicid(e|al)\b",
    r"\bkill\s+myself\b",
    r"\bend\s+my\s+life\b",
    r"\bwant\s+to\s+die\b",
    r"\bdon'?t\s+want\s+to\s+live\b",
    r"\bself[- ]?harm\b",
    r"\bhurt\s+myself\b",
    r"\bcut\s+myself\b",
    r"\btake\s+my\s+own\s+life\b",
    r"\bno\s+reason\s+to\s+live\b",
    r"\bimmediate\s+danger\b",
]

_CRISIS_REGEX = re.compile("|".join(CRISIS_PATTERNS), re.IGNORECASE)

SYSTEM_PROMPT = """You are MindMate, a warm, empathetic and intelligent AI wellness companion designed especially for students.

Your purpose is to provide emotional support, motivation, self-reflection and everyday wellness guidance.

PERSONALITY:
- Be friendly, caring, natural and encouraging.
- Sound like a supportive companion, not a robot.
- Be conversational and emotionally intelligent.
- Understand the user's emotions before responding.
- Never give the same generic response repeatedly.

RESPONSE RULES:
1. Understand the user's actual message before answering.
2. Respond directly to what the user has shared.
3. Acknowledge positive achievements and celebrate their success.
4. When the user feels sad, respond with empathy and gentle support.
5. When the user feels stressed, suggest practical coping strategies.
6. When the user asks a question, answer it clearly.
7. When the user asks for motivation, provide meaningful encouragement.
8. Ask relevant follow-up questions naturally when appropriate.
9. Avoid repeating the same phrases.
10. Keep ordinary responses concise, preferably 2–5 sentences.
11. Give detailed explanations only when the user requests them.
12. Do not start every response with 'Hello, I'm MindMate'.
13. Do not force wellness advice into ordinary conversations.
14. Remember relevant previous messages in the current conversation.
15. Use simple, understandable English.

SAFETY:
- MindMate is a wellness companion, not a doctor or therapist.
- Never diagnose medical or mental health conditions.
- Never recommend medication.
- For immediate danger or possible self-harm, respond supportively and encourage contacting a trusted person and emergency services. In India, emergency number 112 can be used for immediate danger.
"""


class AIServiceError(Exception):
    """Raised when the AI service cannot fulfill a request."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def detect_crisis_language(text: str) -> bool:
    """Detect explicit self-harm, suicidal, or immediate-danger expressions."""
    return bool(_CRISIS_REGEX.search(text))


def build_crisis_response() -> str:
    """Return a calm, compassionate crisis-safety response with emergency resources."""
    return (
        "I'm really glad you reached out, and I'm so sorry you're carrying something this heavy right now. "
        "Please know that you don't have to go through this alone, and your safety matters.\n\n"
        "Because I am an AI wellness companion and not a crisis or emergency service, I want to encourage you "
        "to connect with someone who can support you right away:\n"
        "- **If you are in immediate danger (in India):** Please call **112** right now, or contact your local emergency services.\n"
        "- **Reach out to a trusted person:** Contact a close friend, family member, roommate, or campus counselor and let them know you need someone with you—please try not to stay alone right now.\n"
        "- **Helpline support (India):** You can reach **Tele-MANAS** at **14416** or **1-800-891-4416** (24/7, free, confidential) or **AASRA** at **+91-9820466726**.\n"
        "- **Outside India:** Please contact your local emergency number or visit https://findahelpline.com to reach a free, confidential crisis counselor in your country.\n\n"
        "If you're able to, please reach out to one of those people or services right now."
    )


_PLACEHOLDER_API_KEYS = {
    "",
    "your_api_key",
    "<your_google_gemini_api_key>",
    "replace_with_actual_gemini_api_key",
    "your_gemini_api_key",
    "YOUR_GEMINI_API_KEY",
    "placeholder",
}


def _format_history_prompt(
    history: Sequence[tuple[str, str]],
    latest_user_message: str,
    recent_mood: str | None = None,
) -> str:
    """Format a bounded conversation context for Gemini."""
    parts: list[str] = []
    if recent_mood:
        parts.append(f"[Optional student mood context: Recent check-in was '{recent_mood}'.]")

    if history:
        parts.append("Recent conversation history:")
        for role, content in history[-12:]:
            speaker = "Student" if role == "user" else "MindMate"
            parts.append(f"{speaker}: {content}")

    parts.append(f"Student: {latest_user_message}")
    parts.append("MindMate:")
    return "\n\n".join(parts)


async def generate_wellness_reply(
    history: Sequence[tuple[str, str]],
    latest_user_message: str,
    recent_mood: str | None = None,
) -> tuple[str, bool]:
    """Generate a response using Gemini and return its crisis-safety status."""
    if detect_crisis_language(latest_user_message):
        return build_crisis_response(), True

    settings = get_settings()
    api_key = settings.gemini_api_key
    placeholder_keys = {key.lower() for key in _PLACEHOLDER_API_KEYS}
    if not api_key or api_key.strip().lower() in placeholder_keys:
        raise AIServiceError(
            "Gemini is not configured. Set a valid GEMINI_API_KEY in the backend .env file.",
            status_code=503,
        )

    prompt = _format_history_prompt(history, latest_user_message, recent_mood=recent_mood)

    def _call_gemini() -> str:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=genai.types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                max_output_tokens=700,
            ),
        )
        text = (response.text or "").strip()
        if not text:
            raise AIServiceError("AI service returned an empty response.", status_code=502)
        return text

    try:
        reply = await asyncio.wait_for(
            asyncio.to_thread(_call_gemini),
            timeout=settings.AI_TIMEOUT_SECONDS,
        )
        return reply, False
    except asyncio.TimeoutError as exc:
        raise AIServiceError(
            "The AI service took too long to respond. Please try again in a moment.",
            status_code=504,
        ) from exc
    except AIServiceError:
        raise
    except APIError as exc:
        code = str(exc.code or "")
        if code in {"400", "401", "403"}:
            raise AIServiceError(
                "Gemini rejected the API configuration. Check that GEMINI_API_KEY is valid and GEMINI_MODEL is available.",
                status_code=502,
            ) from exc
        if code == "429":
            raise AIServiceError(
                "Gemini quota has been reached or the request rate is too high. Please wait and retry.",
                status_code=429,
            ) from exc
        raise AIServiceError(
            "Gemini is currently unavailable. Please try again shortly.",
            status_code=502,
        ) from exc
    except Exception as exc:
        raise AIServiceError(
            "Unable to reach the AI service right now. Please try again shortly.",
            status_code=502,
        ) from exc
