from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, Any
from models.schemas import HealthResponse, RootResponse
from config.settings import settings
from utils.logging import get_logger
import time
import sys

logger = get_logger(__name__)
router = APIRouter(tags=["health"])


class DetailedHealthResponse(BaseModel):
    """Detailed health check response"""
    status: str
    service: str
    version: str
    environment: str
    timestamp: str
    uptime: str
    dependencies: Dict[str, str]


@router.get("/", response_model=RootResponse)
async def root():
    """Root endpoint with API information"""
    return RootResponse(message="MARGDARSHAN API is running")


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Basic health check endpoint
    
    Returns simple health status for load balancers and monitoring
    """
    return HealthResponse(status="healthy", service="career-analyzer")


@router.get("/health/detailed", response_model=DetailedHealthResponse)
async def detailed_health_check():
    """
    Detailed health check endpoint with system information
    
    Returns comprehensive health status including dependencies
    """
    try:
        # Check AI service availability
        from services.ai_service import AIService
        ai_service = AIService()
        ai_status = "available" if (ai_service.vertex_ai_available or any(ai_service.fallback_apis.values())) else "unavailable"
        
        # Check database availability
        from services.mock_user_service import user_service
        db_status = "available" if user_service else "unavailable"
        
        # Get Python version
        python_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
        
        return DetailedHealthResponse(
            status="healthy",
            service="career-analyzer",
            version=settings.API_VERSION,
            environment="development" if settings.DEBUG else "production",
            timestamp=time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime()),
            uptime="N/A",  # Could be enhanced with actual uptime tracking
            dependencies={
                "ai_service": ai_status,
                "database": db_status,
                "python_version": python_version,
                "rate_limiting": "enabled" if settings.RATE_LIMIT_ENABLED else "disabled",
                "caching": "enabled" if settings.CACHE_ENABLED else "disabled"
            }
        )
    except Exception as e:
        logger.error(f"Health check error: {e}", exc_info=True)
        return DetailedHealthResponse(
            status="degraded",
            service="career-analyzer",
            version=settings.API_VERSION,
            environment="development" if settings.DEBUG else "production",
            timestamp=time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime()),
            uptime="N/A",
            dependencies={"error": str(e)}
        )
