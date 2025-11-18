"""
Rate limiting middleware using slowapi
"""
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request
from config.settings import settings
from utils.logging import get_logger

logger = get_logger(__name__)

# Initialize limiter
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[f"{settings.RATE_LIMIT_PER_MINUTE}/minute"] if settings.RATE_LIMIT_ENABLED else [],
    storage_uri="memory://",  # In production, use Redis: "redis://localhost:6379"
    headers_enabled=True
)


def get_rate_limit_middleware(app):
    """
    Get rate limiting middleware for FastAPI app
    
    Args:
        app: FastAPI application instance
    
    Returns:
        Configured rate limiting middleware
    """
    if not settings.RATE_LIMIT_ENABLED:
        logger.info("Rate limiting is disabled")
        return None
    
    # Add rate limit exception handler
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    
    logger.info(f"Rate limiting enabled: {settings.RATE_LIMIT_PER_MINUTE} requests per minute")
    
    return limiter


def rate_limit(limit: str = None):
    """
    Decorator for rate limiting specific endpoints
    
    Usage:
        @router.post("/endpoint")
        @rate_limit("10/minute")
        async def endpoint():
            ...
    """
    if not settings.RATE_LIMIT_ENABLED:
        # Return no-op decorator if rate limiting is disabled
        def noop_decorator(func):
            return func
        return noop_decorator
    
    default_limit = f"{settings.RATE_LIMIT_PER_MINUTE}/minute"
    return limiter.limit(limit or default_limit)

