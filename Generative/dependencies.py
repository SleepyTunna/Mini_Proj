from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from models.schemas import User
from services.auth_service import auth_service
from services.mock_user_service import user_service
from utils.logging import get_logger
from typing import Optional

logger = get_logger(__name__)
security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> Optional[User]:
    """
    Get current authenticated user (optional)
    
    Returns None if not authenticated, allowing for optional auth endpoints
    """
    if not credentials:
        return None
    
    try:
        token_data = auth_service.verify_token(credentials.credentials)
        if token_data is None:
            logger.debug("Token verification failed")
            return None
        
        user_data = await user_service.get_user_by_email(token_data.email)
        if user_data is None:
            logger.warning(f"User not found for email: {token_data.email}")
            return None
        
        # Check if user is active
        if not user_data.get("is_active", True):
            logger.warning(f"Inactive user attempted access: {token_data.email}")
            return None
        
        return User(
            id=user_data["id"],
            email=user_data["email"],
            full_name=user_data["full_name"],
            skills=user_data.get("skills", ""),
            expertise=user_data.get("expertise", ""),
            created_at=user_data["created_at"],
            updated_at=user_data["updated_at"]
        )
    except Exception as e:
        logger.error(f"Error getting current user: {e}")
        return None


async def get_current_user_required(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> User:
    """
    Get current authenticated user (required)
    
    Raises HTTPException if not authenticated
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not credentials:
        logger.warning("Missing credentials in required auth endpoint")
        raise credentials_exception
    
    try:
        token_data = auth_service.verify_token(credentials.credentials)
        if token_data is None:
            logger.warning("Invalid token in required auth endpoint")
            raise credentials_exception
        
        user_data = await user_service.get_user_by_email(token_data.email)
        if user_data is None:
            logger.warning(f"User not found: {token_data.email}")
            raise credentials_exception
        
        # Check if user is active
        if not user_data.get("is_active", True):
            logger.warning(f"Inactive user attempted access: {token_data.email}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive"
            )
        
        return User(
            id=user_data["id"],
            email=user_data["email"],
            full_name=user_data["full_name"],
            skills=user_data.get("skills", ""),
            expertise=user_data.get("expertise", ""),
            created_at=user_data["created_at"],
            updated_at=user_data["updated_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_current_user_required: {e}")
        raise credentials_exception