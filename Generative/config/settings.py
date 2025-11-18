import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings and configuration with validation"""
    
    # API Configuration
    API_TITLE: str = Field(default="Student Compass API", description="API title")
    API_VERSION: str = Field(default="1.0.0", description="API version")
    API_DESCRIPTION: str = Field(
        default="A FastAPI backend service that uses Google's Vertex AI to analyze skills and generate career recommendations for students",
        description="API description"
    )
    
    # Server Configuration
    HOST: str = Field(default="0.0.0.0", description="Server host")
    PORT: int = Field(default=8003, ge=1, le=65535, description="Server port")
    
    # CORS Configuration
    ALLOWED_ORIGINS: List[str] = Field(
        default=[
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3001",
            "http://localhost:3002",
            "http://127.0.0.1:3002",
            "http://localhost:3005",
            "http://127.0.0.1:3005",
        ],
        description="Allowed CORS origins"
    )
    
    # Google Cloud Configuration
    GOOGLE_CLOUD_PROJECT: str = Field(
        default="your-project-id",
        description="Google Cloud project ID"
    )
    
    # API Keys
    GOOGLE_GENAI_API_KEY: str = Field(
        default="",
        description="Google Generative AI API Key"
    )
    YOUTUBE_API_KEY: str = Field(
        default="",
        description="YouTube API Key"
    )
    
    # Firestore Configuration
    FIRESTORE_DATABASE: str = Field(
        default="(default)",
        description="Firestore database name"
    )
    
    # AI Configuration
    AI_MODEL_NAME: str = Field(
        default="gemini-1.0-pro",
        description="AI model name"
    )
    
    # Authentication Configuration
    SECRET_KEY: str = Field(
        default="your-secret-key-change-this-in-production",
        min_length=32,
        description="JWT secret key (must be at least 32 characters)"
    )
    ALGORITHM: str = Field(default="HS256", description="JWT algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=30,
        ge=1,
        le=1440,
        description="Access token expiration in minutes"
    )
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(
        default=7,
        ge=1,
        le=30,
        description="Refresh token expiration in days"
    )
    
    # Logging Configuration
    LOG_LEVEL: str = Field(
        default="INFO",
        description="Logging level"
    )
    LOG_FILE: Optional[str] = Field(
        default=None,
        description="Log file path (optional)"
    )
    
    # API Documentation
    DEBUG: bool = Field(
        default=False,
        description="Enable debug mode and API documentation"
    )
    
    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = Field(
        default=True,
        description="Enable rate limiting"
    )
    RATE_LIMIT_PER_MINUTE: int = Field(
        default=60,
        ge=1,
        description="Requests per minute limit"
    )
    
    # Cache Configuration
    CACHE_ENABLED: bool = Field(
        default=True,
        description="Enable caching"
    )
    CACHE_TTL_SECONDS: int = Field(
        default=3600,
        ge=0,
        description="Cache TTL in seconds"
    )
    CACHE_MAX_SIZE: int = Field(
        default=1000,
        ge=1,
        description="Maximum cache size"
    )
    
    # API Retry Configuration
    API_RETRY_MAX_ATTEMPTS: int = Field(
        default=3,
        ge=1,
        le=10,
        description="Maximum API retry attempts"
    )
    API_RETRY_INITIAL_DELAY: float = Field(
        default=1.0,
        ge=0.1,
        description="Initial retry delay in seconds"
    )
    API_RETRY_MAX_DELAY: float = Field(
        default=60.0,
        ge=1.0,
        description="Maximum retry delay in seconds"
    )
    
    # Security Configuration
    PASSWORD_MIN_LENGTH: int = Field(
        default=8,
        ge=6,
        le=128,
        description="Minimum password length"
    )
    PASSWORD_REQUIRE_UPPERCASE: bool = Field(
        default=True,
        description="Require uppercase in password"
    )
    PASSWORD_REQUIRE_LOWERCASE: bool = Field(
        default=True,
        description="Require lowercase in password"
    )
    PASSWORD_REQUIRE_DIGIT: bool = Field(
        default=True,
        description="Require digit in password"
    )
    PASSWORD_REQUIRE_SPECIAL: bool = Field(
        default=True,
        description="Require special character in password"
    )
    
    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v):
        """Validate secret key is not default in production"""
        if v == "your-secret-key-change-this-in-production":
            import warnings
            warnings.warn(
                "Using default SECRET_KEY. Change this in production!",
                UserWarning
            )
        return v
    
    @field_validator("LOG_LEVEL")
    @classmethod
    def validate_log_level(cls, v):
        """Validate log level"""
        valid_levels = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]
        if isinstance(v, str) and v.upper() not in valid_levels:
            return "INFO"
        return v.upper() if isinstance(v, str) else v
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()


# Global settings instance
settings = get_settings()