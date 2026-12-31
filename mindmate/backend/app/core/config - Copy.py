"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

# Look for .env in mindmate/ or mindmate/backend/
BASE_DIR = Path(__file__).resolve().parents[3]
BACKEND_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env", override=True)


class Settings(BaseSettings):
    """Application settings validated via Pydantic."""

    APP_NAME: str = "MindMate – AI Wellness Companion"
    DATABASE_URL: str = f"sqlite:///{(BACKEND_DIR / 'mindmate.db').as_posix()}"

    GEMINI_API_KEY: str = ""
    AI_API_KEY: str = ""  # Legacy compatibility
    GEMINI_MODEL: str = "gemini-3.1-flash-lite"
    AI_MODEL: str = "gemini-3.1-flash-lite"  # Legacy compatibility
    AI_TIMEOUT_SECONDS: float = 30.0

    SECRET_KEY: str = "dev-insecure-change-in-production"
    JWT_SECRET: str = ""  # Legacy compatibility
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    CHAT_RATE_LIMIT_PER_MINUTE: int = 20

    model_config = SettingsConfigDict(
        env_file=[str(BASE_DIR / ".env"), str(BACKEND_DIR / ".env")],
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def gemini_api_key(self) -> str:
        return (self.GEMINI_API_KEY or self.AI_API_KEY).strip()

    @property
    def gemini_model(self) -> str:
        if self.GEMINI_MODEL:
            return self.GEMINI_MODEL.strip()
        return self.AI_MODEL.strip() or "gemini-flash-latest"

    @property
    def jwt_secret(self) -> str:
        if self.SECRET_KEY and self.SECRET_KEY != "dev-insecure-change-in-production":
            return self.SECRET_KEY
        return self.JWT_SECRET or self.SECRET_KEY

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
