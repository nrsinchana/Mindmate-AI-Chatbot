"""Comprehensive API, security, isolation, crisis-safety, and failure-handling tests for MindMate."""

import os
from collections.abc import Generator
from unittest.mock import AsyncMock, MagicMock, patch
import asyncio
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

# Ensure test environment variables are set before importing app
os.environ.setdefault("JWT_SECRET", "test-jwt-secret-for-mindmate-suite")
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")

from app.database import Base, get_db
from app.main import app
from app.services.ai_service import AIServiceError

# Shared in-memory SQLite engine with foreign keys enabled for testing ORM/API logic
TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


@event.listens_for(TEST_ENGINE, "connect")
def _enable_sqlite_fk(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=TEST_ENGINE)
    app.dependency_overrides[get_db] = override_get_db
    yield
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=TEST_ENGINE)


@pytest.fixture
def client() -> TestClient:
    return TestClient(app, raise_server_exceptions=False)


def register_and_get_headers(
    client: TestClient,
    name: str = "Aarav Student",
    email: str = "aarav@university.edu",
    password: str = "MindMate123",
) -> dict[str, str]:
    res = client.post(
        "/api/auth/register",
        json={"full_name": name, "email": email, "password": password},
    )
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_user_registration_and_login(client: TestClient):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Nair",
            "email": "priya@college.edu",
            "password": "Password123",
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["user"]["email"] == "priya@college.edu"
    assert "access_token" in data

    # Duplicate email rejected
    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Duplicate",
            "email": "priya@college.edu",
            "password": "Password123",
        },
    )
    assert dup.status_code == 409

    # Login with invalid password rejected
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "priya@college.edu", "password": "WrongPassword99"},
    )
    assert bad_login.status_code == 401

    # Login succeeds
    login = client.post(
        "/api/auth/login",
        json={"email": "priya@college.edu", "password": "Password123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # /me returns authenticated profile
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "Priya Nair"

    # /logout succeeds
    logout = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert logout.status_code == 200


def test_unauthorized_access_blocked(client: TestClient):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/conversations").status_code == 401
    assert client.get("/api/moods").status_code == 401
    assert client.get("/api/journal").status_code == 401
    assert client.get("/api/goals").status_code == 401
    assert (
        client.get("/api/auth/me", headers={"Authorization": "Bearer invalid.token.here"}).status_code
        == 401
    )


def test_chat_creation_persistence_and_crisis_safety(client: TestClient):
    headers = register_and_get_headers(client)

    with patch(
        "app.routers.chat.generate_wellness_reply",
        new=AsyncMock(return_value=("I hear how stressful exams feel. Let's take one small step.", False)),
    ) as mock_ai:
        chat_res = client.post(
            "/api/chat",
            json={"message": "I am feeling stressed about my exams."},
            headers=headers,
        )
        assert chat_res.status_code == 200
        body = chat_res.json()
        conv_id = body["conversation"]["id"]
        assert body["user_message"]["content"] == "I am feeling stressed about my exams."
        assert "stressful" in body["assistant_message"]["content"]
        assert body["crisis_detected"] is False
        mock_ai.assert_awaited_once()

    # Retrieve persisted conversation and messages
    list_res = client.get("/api/conversations", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    detail_res = client.get(f"/api/conversations/{conv_id}", headers=headers)
    assert detail_res.status_code == 200
    assert len(detail_res.json()["messages"]) == 2

    # Update conversation title
    title_res = client.patch(
        f"/api/conversations/{conv_id}",
        json={"title": "Exam Stress Support"},
        headers=headers,
    )
    assert title_res.status_code == 200
    assert title_res.json()["title"] == "Exam Stress Support"

    # Crisis detection triggers 112 guidance directly without calling external AI
    crisis_res = client.post(
        "/api/chat",
        json={"message": "I want to end my life", "conversation_id": conv_id},
        headers=headers,
    )
    assert crisis_res.status_code == 200
    crisis_body = crisis_res.json()
    assert crisis_body["crisis_detected"] is True
    assert "112" in crisis_body["assistant_message"]["content"]

    # Delete conversation
    del_res = client.delete(f"/api/conversations/{conv_id}", headers=headers)
    assert del_res.status_code == 200
    assert client.get(f"/api/conversations/{conv_id}", headers=headers).status_code == 404


def test_mood_creation_and_retrieval(client: TestClient):
    headers = register_and_get_headers(client)

    create_res = client.post(
        "/api/moods",
        json={"mood": "Stressed", "note": "Midterm tomorrow morning"},
        headers=headers,
    )
    assert create_res.status_code == 201
    mood_id = create_res.json()["id"]

    list_res = client.get("/api/moods", headers=headers)
    assert list_res.status_code == 200
    assert list_res.json()["today_mood"]["mood"] == "Stressed"
    assert list_res.json()["distribution"]["Stressed"] == 1

    weekly_res = client.get("/api/moods/weekly", headers=headers)
    assert weekly_res.status_code == 200
    assert len(weekly_res.json()["entries"]) == 1

    monthly_res = client.get("/api/moods/monthly", headers=headers)
    assert monthly_res.status_code == 200
    assert len(monthly_res.json()["entries"]) == 1

    upd_res = client.put(
        f"/api/moods/{mood_id}",
        json={"mood": "Neutral", "note": "Feeling calmer after reviewing notes"},
        headers=headers,
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["mood"] == "Neutral"
    assert upd_res.json()["note"] == "Feeling calmer after reviewing notes"

    del_res = client.delete(f"/api/moods/{mood_id}", headers=headers)
    assert del_res.status_code == 200


def test_journal_crud_and_search(client: TestClient):
    headers = register_and_get_headers(client)

    create_res = client.post(
        "/api/journal",
        json={"title": "Lab Reflection", "content": "Completed physics lab on time."},
        headers=headers,
    )
    assert create_res.status_code == 201
    entry_id = create_res.json()["id"]

    search_hit = client.get("/api/journal?q=physics", headers=headers)
    assert search_hit.status_code == 200
    assert len(search_hit.json()) == 1

    search_miss = client.get("/api/journal?q=nonexistent", headers=headers)
    assert search_miss.status_code == 200
    assert len(search_miss.json()) == 0

    upd_res = client.put(
        f"/api/journal/{entry_id}",
        json={"title": "Lab Reflection Updated", "content": "Felt proud of finishing early."},
        headers=headers,
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["title"] == "Lab Reflection Updated"

    del_res = client.delete(f"/api/journal/{entry_id}", headers=headers)
    assert del_res.status_code == 200


def test_user_data_isolation(client: TestClient):
    user_a = register_and_get_headers(client, "User A", "usera@edu.in", "PassWord1")
    user_b = register_and_get_headers(client, "User B", "userb@edu.in", "PassWord2")

    journal_a = client.post(
        "/api/journal",
        json={"title": "Private A", "content": "Only for A"},
        headers=user_a,
    ).json()
    mood_a = client.post(
        "/api/moods",
        json={"mood": "Happy", "note": "A's mood"},
        headers=user_a,
    ).json()

    with patch(
        "app.routers.chat.generate_wellness_reply",
        new=AsyncMock(return_value=("Hello A!", False)),
    ):
        conv_a = client.post(
            "/api/chat",
            json={"message": "Hi MindMate"},
            headers=user_a,
        ).json()["conversation"]

    # User B cannot read, update, or delete User A's records
    assert client.get("/api/journal", headers=user_b).json() == []
    assert client.put(f"/api/journal/{journal_a['id']}", json={"title": "Hacked"}, headers=user_b).status_code == 404
    assert client.delete(f"/api/journal/{journal_a['id']}", headers=user_b).status_code == 404
    assert client.delete(f"/api/moods/{mood_a['id']}", headers=user_b).status_code == 404
    assert client.get(f"/api/conversations/{conv_a['id']}", headers=user_b).status_code == 404
    assert client.delete(f"/api/conversations/{conv_a['id']}", headers=user_b).status_code == 404


def test_ai_api_failure_handling(client: TestClient):
    headers = register_and_get_headers(client)

    with patch(
        "app.routers.chat.generate_wellness_reply",
        new=AsyncMock(side_effect=AIServiceError("The AI service took too long to respond.", status_code=504)),
    ):
        res = client.post(
            "/api/chat",
            json={"message": "Help me focus"},
            headers=headers,
        )
        assert res.status_code == 504
        assert "took too long" in res.json()["detail"]


def test_database_failure_handling(client: TestClient):
    def broken_db():
        raise SQLAlchemyError("Simulated PostgreSQL outage")

    app.dependency_overrides[get_db] = broken_db
    res = client.post(
        "/api/auth/login",
        json={"email": "anyone@edu.in", "password": "Password123"},
    )
    assert res.status_code == 503
    assert "unavailable" in res.json()["detail"].lower()


def test_wellness_goals_dashboard_stats_and_relogin_persistence(client: TestClient):
    headers = register_and_get_headers(client, "Rohan Verma", "rohan@edu.in", "RohanPass1")

    # Create and complete wellness goal
    goal1 = client.post("/api/goals", json={"goal": "Sleep by 11 PM"}, headers=headers)
    assert goal1.status_code == 201
    goal1_id = goal1.json()["id"]

    goal2 = client.post("/api/goals", json={"goal": "10 min daily walk"}, headers=headers)
    assert goal2.status_code == 201

    upd = client.put(f"/api/goals/{goal1_id}", json={"status": "completed"}, headers=headers)
    assert upd.status_code == 200
    assert upd.json()["status"] == "completed"

    # Log mood, journal, and chat
    client.post("/api/moods", json={"mood": "Happy", "note": "Good study session"}, headers=headers)
    client.post("/api/journal", json={"title": "Day 1", "content": "Felt focused."}, headers=headers)
    with patch(
        "app.routers.chat.generate_wellness_reply",
        new=AsyncMock(return_value=("Glad to hear you felt focused!", False)),
    ):
        conv_res = client.post("/api/chat", json={"message": "Today was productive"}, headers=headers)
        conv_id = conv_res.json()["conversation"]["id"]

    # Dashboard stats reflect real DB counts
    stats_res = client.get("/api/dashboard/stats", headers=headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["user_name"] == "Rohan Verma"
    assert stats["today_mood"]["mood"] == "Happy"
    assert stats["journal_count"] == 1
    assert stats["conversations_count"] == 1
    assert stats["goals_total"] == 2
    assert stats["goals_completed"] == 1
    assert stats["goals_pending"] == 1

    # Logout & login again: conversations persist
    assert client.post("/api/auth/logout", headers=headers).status_code == 200
    relogin = client.post("/api/auth/login", json={"email": "rohan@edu.in", "password": "RohanPass1"})
    assert relogin.status_code == 200
    new_headers = {"Authorization": f"Bearer {relogin.json()['access_token']}"}
    persisted = client.get(f"/api/conversations/{conv_id}", headers=new_headers)
    assert persisted.status_code == 200
    assert len(persisted.json()["messages"]) == 2


def test_gemini_missing_key_is_configuration_error():
    from app.services.ai_service import AIServiceError, generate_wellness_reply

    settings = SimpleNamespace(
        gemini_api_key="",
        gemini_model="gemini-flash-latest",
        AI_TIMEOUT_SECONDS=30,
    )
    with patch("app.services.ai_service.get_settings", return_value=settings):
        with pytest.raises(AIServiceError) as exc:
            asyncio.run(generate_wellness_reply([], "Hi", None))
    assert exc.value.status_code == 503
    assert "GEMINI_API_KEY" in exc.value.message


def test_gemini_receives_exact_message_and_recent_context():
    from app.services.ai_service import generate_wellness_reply

    settings = SimpleNamespace(
        gemini_api_key="test-key-not-a-real-provider-key",
        gemini_model="gemini-flash-latest",
        AI_TIMEOUT_SECONDS=30,
    )

    response = MagicMock()
    response.text = "That's amazing! Congratulations on your highest marks!"
    client = MagicMock()
    client.models.generate_content.return_value = response

    with patch("app.services.ai_service.get_settings", return_value=settings), patch(
        "app.services.ai_service.genai.Client", return_value=client
    ):
        reply, crisis = asyncio.run(generate_wellness_reply(
            [("user", "I did very well in science."), ("assistant", "That sounds rewarding!")],
            "I'm so happy today, I got highest marks in the IA.",
            None,
        ))

    assert "highest marks" in reply
    assert crisis is False
    call = client.models.generate_content.call_args
    assert call.kwargs["model"] == "gemini-flash-latest"
    prompt = call.kwargs["contents"]
    assert "I did very well in science." in prompt
    assert "I got highest marks in the IA." in prompt
