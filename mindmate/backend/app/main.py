"""MindMate FastAPI application entrypoint."""

from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.database import check_database_connection
from app.routers import auth, chat, dashboard, goals, journal, moods, profile, recommendations

logger = logging.getLogger("mindmate")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Verify configured database connectivity on startup."""
    if check_database_connection():
        logger.info("Database connection verified.")
    else:
        logger.warning(
            "Database is unreachable at startup. Verify DATABASE_URL and database status."
        )
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Empathetic AI wellness companion API for students.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """Return a clear 503 error when the configured database is unavailable."""
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "detail": "Database service is currently unavailable. Please verify the database configuration."
        },
    )


@app.get("/api/health", tags=["Health"])
def health_check() -> JSONResponse:
    """Verify API and database health."""
    db_ok = check_database_connection()
    if not db_ok:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "error",
                "database": "disconnected",
                "detail": "Cannot connect to the configured database. Check DATABASE_URL and database status.",
            },
        )
    return JSONResponse(
        status_code=status.HTTP_200_OK,
        content={"status": "ok", "database": "connected"},
    )


app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(moods.router)
app.include_router(journal.router)
app.include_router(goals.router)
app.include_router(profile.router)
app.include_router(recommendations.router)
app.include_router(dashboard.router)
