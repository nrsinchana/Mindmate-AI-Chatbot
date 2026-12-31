# MindMate – AI Wellness Companion

MindMate is a full-stack, AI-powered student wellness companion built with **React + Vite + Tailwind CSS**, **FastAPI + SQLAlchemy + Alembic**, **SQLite**, and optional **Google Gemini** chat support.

> **Important Wellness Notice:** MindMate is a wellness support tool, **not** a doctor, therapist, diagnostic system, or emergency service. It never diagnoses mental health conditions or prescribes medications. If you are in immediate danger in India, call **112** or Tele-MANAS at **14416**.

---

## Project Structure

```text
mindmate/
├── frontend/
│   ├── src/
│   │   ├── components/       # Layout, ConfirmDialog, MoodBadge
│   │   ├── pages/            # Landing, Auth, Dashboard, Chat, Moods, Journal, Wellness, Profile
│   │   ├── services/         # REST API client (api.js)
│   │   ├── hooks/            # Custom hooks
│   │   ├── context/          # AuthContext (JWT session state)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── routers/          # auth, chat, moods, journal, goals, profile, recommendations
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── services/         # Gemini AI service & personalized recommendations
│   │   ├── core/             # Config, Argon2/JWT security, rate limiter, auth dependency
│   │   ├── database.py
│   │   └── main.py
│   ├── migrations/           # Alembic migrations
│   ├── tests/                # Pytest API, isolation, crisis-safety, & failure tests
│   ├── alembic.ini
│   └── requirements.txt
├── .env.example
└── README.md
```

---

## Prerequisites

- **Python** 3.11+
- **Node.js** 18+ and npm
- **SQLite** is included with Python; no separate database server is needed.
- **Google Gemini API Key** (from Google AI Studio) for AI chat only; other features work without it.

---

## 1. Environment Variables

The app uses `backend/mindmate.db` by default. No database setup or `.env` file is required for local use. To configure Gemini chat, create `backend/.env` with:

```env
AI_API_KEY=your_google_gemini_api_key
AI_MODEL=gemini-helium
AI_TIMEOUT_SECONDS=30
JWT_SECRET=replace_with_secure_random_secret
JWT_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
CHAT_RATE_LIMIT_PER_MINUTE=20
```

Generate a strong `JWT_SECRET`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

---

## 2. Backend Setup & Migrations

Set up the Python virtual environment and install backend dependencies:

```bash
cd mindmate/backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Run Alembic migrations to create the local SQLite database and tables:

```bash
alembic upgrade head
```

---

## 3. Running the Application

### Start the Backend (FastAPI)

```bash
cd mindmate/backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

Interactive OpenAPI docs are available at `http://localhost:8000/docs`.

### Start the Frontend (React + Vite)

```bash
cd mindmate/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 4. Running Tests

```bash
cd mindmate/backend
.\.venv\Scripts\Activate.ps1
pytest -v
```

Build check for frontend:

```bash
cd mindmate/frontend
npm run build
```

---

## 5. REST API Endpoints

### Health
- `GET /api/health` — Checks API and configured database connectivity (`503` if DB is unreachable).

### Authentication
- `POST /api/auth/register` — Register user, returns JWT + user profile.
- `POST /api/auth/login` — Authenticate user, returns JWT + user profile.
- `GET /api/auth/me` — Get current authenticated user.
- `POST /api/auth/logout` — Sign out current session.

### AI Chatbot & Conversations
- `POST /api/chat` — Send message to MindMate AI (rate-limited, crisis-safe, persists turns in SQLite).
- `GET /api/conversations` — List user's saved conversations.
- `GET /api/conversations/{id}` — Retrieve conversation with full message history.
- `DELETE /api/conversations/{id}` — Delete conversation and cascade messages.

### Mood Tracker
- `POST /api/moods` — Log mood (`Very Happy`, `Happy`, `Neutral`, `Sad`, `Stressed`, `Anxious`) + optional note.
- `GET /api/moods` — Get 30-day mood entries, today's mood, and distribution.
- `GET /api/moods/weekly` — Get 7-day mood entries and distribution.
- `DELETE /api/moods/{id}` — Delete a mood entry.

### Daily Journal
- `POST /api/journal` — Create a journal entry.
- `GET /api/journal?q=...` — List or search journal entries.
- `PUT /api/journal/{id}` — Update a journal entry.
- `DELETE /api/journal/{id}` — Delete a journal entry.

### Wellness Goals & Recommendations
- `POST /api/goals` — Create a wellness goal.
- `GET /api/goals` — List user's wellness goals.
- `PUT /api/goals/{id}` — Update goal text or status (`active` / `completed`).
- `DELETE /api/goals/{id}` — Delete a wellness goal.
- `GET /api/recommendations` — Get personalized general wellness suggestions based on mood & goals.

### Profile & Settings
- `PUT /api/profile` — Update name, email, AI mood-context privacy setting, or password.
- `DELETE /api/profile` — Permanently delete account and all cascade-associated data.
