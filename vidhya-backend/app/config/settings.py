"""
app/config/settings.py  -  Application Settings
Reads from .env file using Pydantic BaseSettings.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Server
    PORT        : int = 5000
    ENVIRONMENT : str = "development"

    # MongoDB — set via .env locally, or via your host's environment variables in production.
    # Do NOT commit real credentials here.
    MONGODB_URI : str = "mongodb://localhost:27017/vidhya"

    # JWT — MUST be overridden with a long random secret in production
    JWT_SECRET      : str = "change_this_in_production"
    JWT_ALGORITHM   : str = "HS256"
    JWT_EXPIRES_DAYS: int = 7

    # Google OAuth
    GOOGLE_CLIENT_ID: str = "803792661988-1mfd36s2pbpi5i54bb2hl9r167061cei.apps.googleusercontent.com"

    # File Uploads
    MAX_FILE_SIZE_MB: int = 5

    # Rate Limiting
    RATE_LIMIT: str = "100/minute"

    # CORS — comma-separated list of allowed frontend origins
    CLIENT_URL: str = "http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
