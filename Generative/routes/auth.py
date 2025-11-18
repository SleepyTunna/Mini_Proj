from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from models.schemas import UserCreate, UserLogin, UserUpdate, User, Token
from services.mock_user_service import user_service
from services.auth_service import auth_service
from dependencies import get_current_user_required
from config.settings import settings
from utils.logging import get_logger
from utils.validation import validate_email
from middleware.rate_limit_middleware import rate_limit

logger = get_logger(__name__)
router = APIRouter(prefix="/auth", tags=["authentication"])
security = HTTPBearer()


class RefreshTokenRequest(BaseModel):
    """Refresh token request model"""
    refresh_token: str


class LogoutRequest(BaseModel):
    """Logout request model"""
    token: str

@router.post("/register", response_model=Token)
@rate_limit("5/minute")  # Limit registration attempts
async def register(request: Request, user_data: UserCreate):
    """
    Register a new user with enhanced validation
    
    Rate limited to 5 requests per minute to prevent abuse
    """
    try:
        # Validate email format
        is_valid, error_msg = validate_email(user_data.email)
        if not is_valid:
            logger.warning(f"Registration attempt with invalid email: {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid email: {error_msg}"
            )
        
        # Validate password strength
        is_valid, error_msg = auth_service.validate_password_strength(user_data.password)
        if not is_valid:
            logger.warning(f"Registration attempt with weak password for: {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Weak password: {error_msg}"
            )
        
        user = await user_service.create_user(user_data)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create user"
            )
        
        # Create access and refresh tokens
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = auth_service.create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        refresh_token = auth_service.create_refresh_token(data={"sub": user.email})
        
        logger.info(f"User registered successfully: {user.email}")
        
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=user
        )
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Registration validation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Registration error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration. Please try again."
        )

@router.post("/login", response_model=Token)
@rate_limit("10/minute")  # Limit login attempts
async def login(request: Request, user_credentials: UserLogin):
    """
    Login user with enhanced security
    
    Rate limited to 10 requests per minute to prevent brute force attacks
    """
    try:
        # Validate email format
        is_valid, error_msg = validate_email(user_credentials.email)
        if not is_valid:
            logger.warning(f"Login attempt with invalid email: {user_credentials.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid email: {error_msg}"
            )
        
        user = await user_service.authenticate_user(
            user_credentials.email, 
            user_credentials.password
        )
        
        if not user:
            logger.warning(f"Failed login attempt for: {user_credentials.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Create access and refresh tokens
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = auth_service.create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        refresh_token = auth_service.create_refresh_token(data={"sub": user.email})
        
        logger.info(f"User logged in successfully: {user.email}")
        
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=user
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during login. Please try again."
        )

@router.get("/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user_required)):
    """Get current user information"""
    return current_user

@router.post("/refresh", response_model=Token)
async def refresh_token(request: RefreshTokenRequest):
    """
    Refresh access token using refresh token
    """
    try:
        # Verify refresh token
        token_data = auth_service.verify_token(request.refresh_token, token_type="refresh")
        if not token_data:
            logger.warning("Invalid refresh token provided")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Get user
        if not token_data.email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid token: missing email"
            )
        user_data = await user_service.get_user_by_email(token_data.email)
        if not user_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Create new access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = auth_service.create_access_token(
            data={"sub": user_data["email"]}, expires_delta=access_token_expires
        )
        
        user = User(
            id=user_data["id"],
            email=user_data["email"],
            full_name=user_data["full_name"],
            skills=user_data.get("skills", ""),
            expertise=user_data.get("expertise", ""),
            created_at=user_data["created_at"],
            updated_at=user_data["updated_at"]
        )
        
        logger.info(f"Token refreshed for: {user.email}")
        
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=user
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Token refresh error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during token refresh. Please try again."
        )


@router.post("/logout")
async def logout(
    request: LogoutRequest,
    current_user: User = Depends(get_current_user_required)
):
    """
    Logout user by blacklisting the token
    """
    try:
        auth_service.blacklist_token(request.token)
        logger.info(f"User logged out: {current_user.email}")
        return {"message": "Logged out successfully"}
    except Exception as e:
        logger.error(f"Logout error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during logout. Please try again."
        )


@router.put("/me", response_model=User)
async def update_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user_required)
):
    """Update current user information with validation"""
    try:
        updated_user = await user_service.update_user(current_user.id, user_update)
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to update user"
            )
        logger.info(f"User updated: {current_user.email}")
        return updated_user
    except ValueError as e:
        logger.warning(f"User update validation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"User update error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during update. Please try again."
        )