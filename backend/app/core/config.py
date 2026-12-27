from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    APP_NAME: str = "JaggaJamin Nepal API"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # PostgreSQL / SQLAlchemy (must be provided via .env or environment)
    DATABASE_URL: str
    DB_ECHO: bool = False

    # JWT & Cookies (JWT_SECRET_KEY must be provided via .env or environment)
    JWT_SECRET_KEY: str
    JWT_REFRESH_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    AUTH_COOKIE_NAME: str = "access_token"
    REFRESH_COOKIE_NAME: str = "refresh_token"
    AUTH_COOKIE_SECURE: bool = False
    AUTH_COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"

    # CORS (must be provided via .env or environment)
    CORS_ORIGINS: str

    # Single Admin Seed (imported from .env; used only by CLI seed script)
    ADMIN_EMAIL: str = ""
    ADMIN_PASSWORD: str = ""
    ADMIN_FULL_NAME: str = ""
    ADMIN_PHONE: str = ""

    # Legacy env aliases (fallback if SUPER_ADMIN_* is set in .env)
    SUPER_ADMIN_EMAIL: str = ""
    SUPER_ADMIN_PASSWORD: str = ""
    SUPER_ADMIN_FULL_NAME: str = ""
    SUPER_ADMIN_PHONE: str = ""


    # Cloudinary & Local Uploads
    CLOUDINARY_URL: str = ""
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_UPLOAD_FOLDER: str = "jaggajaminnepal"
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    # WhatsApp Notification Service (configured via .env)
    WHATSAPP_ENABLED: bool = False
    WHATSAPP_SERVICE_URL: str = ""
    WHATSAPP_INTERNAL_TOKEN: str = ""
    WHATSAPP_NOTIFY_NUMBER: str = ""
    WHATSAPP_REQUEST_TIMEOUT_SECONDS: float = 5.0


    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_database_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("DATABASE_URL must be configured in .env")
        return cleaned

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def validate_jwt_secret_key(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("JWT_SECRET_KEY must be configured in .env")
        return cleaned

    @field_validator("CORS_ORIGINS")
    @classmethod
    def validate_cors_origins(cls, value: str) -> str:
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        if not origins:
            raise ValueError("CORS_ORIGINS must be configured in .env")
        return value.strip()

    @field_validator("AUTH_COOKIE_SAMESITE", mode="before")
    @classmethod
    def normalize_samesite(cls, value: str) -> str:
        cleaned = str(value).strip().lower()
        return cleaned if cleaned in {"lax", "strict", "none"} else "lax"

    @model_validator(mode="after")
    def validate_whatsapp_config(self) -> "Settings":
        if self.WHATSAPP_ENABLED:
            if not self.WHATSAPP_SERVICE_URL.strip():
                raise ValueError("WHATSAPP_SERVICE_URL must be configured in .env when WHATSAPP_ENABLED is true")
            if not self.WHATSAPP_INTERNAL_TOKEN.strip():
                raise ValueError("WHATSAPP_INTERNAL_TOKEN must be configured in .env when WHATSAPP_ENABLED is true")
        return self

    @property
    def admin_email(self) -> str:
        return (self.ADMIN_EMAIL or self.SUPER_ADMIN_EMAIL).strip().lower()

    @property
    def admin_password(self) -> str:
        return (self.ADMIN_PASSWORD or self.SUPER_ADMIN_PASSWORD).strip()

    @property
    def admin_full_name(self) -> str:
        return (self.ADMIN_FULL_NAME or self.SUPER_ADMIN_FULL_NAME).strip() or "Admin"

    @property
    def admin_phone(self) -> str | None:
        phone = (self.ADMIN_PHONE or self.SUPER_ADMIN_PHONE).strip()
        return phone or None

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def refresh_secret(self) -> str:
        if self.JWT_REFRESH_SECRET_KEY.strip():
            return self.JWT_REFRESH_SECRET_KEY.strip()
        return f"{self.JWT_SECRET_KEY}-refresh"

    @property
    def sync_database_url(self) -> str:
        url = self.DATABASE_URL
        if url.startswith("postgresql+asyncpg://"):
            converted = url.replace("postgresql+asyncpg://", "postgresql+psycopg://", 1)
            return converted.replace("ssl=require", "sslmode=require")
        if url.startswith("sqlite+aiosqlite://"):
            return url.replace("sqlite+aiosqlite://", "sqlite://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
