from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from jose import JWTError, jwt
from passlib.context import CryptContext
from config.settings import settings
from models.schemas import TokenData
from utils.logging import get_logger
from utils.validation import validate_password
import secrets

logger = get_logger(__name__)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)


class AuthService:
    """Enhanced service for handling authentication operations with improved security"""
    
    def __init__(self):
        self.pwd_context = pwd_context
        self._token_blacklist: set[str] = set()  # In production, use Redis
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        Verify a password against its hash with timing attack protection
        
        Args:
            plain_password: Plain text password
            hashed_password: Hashed password to verify against
        
        Returns:
            True if password matches, False otherwise
        """
        try:
            return self.pwd_context.verify(plain_password, hashed_password)
        except Exception as e:
            logger.warning(f"Password verification error: {e}")
            return False
    
    def get_password_hash(self, password: str) -> str:
        """
        Hash a password with bcrypt
        
        Args:
            password: Plain text password to hash
        
        Returns:
            Hashed password string
        """
        return self.pwd_context.hash(password)
    
    def create_access_token(
        self,
        data: dict,
        expires_delta: Optional[timedelta] = None,
        token_type: str = "access"
    ) -> str:
        """
        Create JWT access token with enhanced security
        
        Args:
            data: Data to encode in token
            expires_delta: Custom expiration time
            token_type: Type of token (access or refresh)
        
        Returns:
            Encoded JWT token string
        """
        to_encode = data.copy()
        
        # Set expiration
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            if token_type == "refresh":
                expire = datetime.utcnow() + timedelta(
                    days=settings.REFRESH_TOKEN_EXPIRE_DAYS
                )
            else:
                expire = datetime.utcnow() + timedelta(
                    minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
                )
        
        # Add standard claims
        to_encode.update({
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": token_type,
            "jti": secrets.token_urlsafe(16)  # Unique token ID
        })
        
        encoded_jwt = jwt.encode(
            to_encode,
            settings.SECRET_KEY,
            algorithm=settings.ALGORITHM
        )
        
        logger.info(f"Created {token_type} token for user: {data.get('sub', 'unknown')}")
        return encoded_jwt
    
    def create_refresh_token(self, data: dict) -> str:
        """
        Create JWT refresh token
        
        Args:
            data: Data to encode in token
        
        Returns:
            Encoded JWT refresh token string
        """
        return self.create_access_token(data, token_type="refresh")
    
    def verify_token(self, token: str, token_type: Optional[str] = None) -> Optional[TokenData]:
        """
        Verify and decode JWT token with enhanced error handling
        
        Args:
            token: JWT token to verify
            token_type: Expected token type (access or refresh)
        
        Returns:
            TokenData if valid, None otherwise
        """
        # Check if token is blacklisted
        if token in self._token_blacklist:
            logger.warning("Attempted to use blacklisted token")
            return None
        
        try:
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=[settings.ALGORITHM]
            )
            
            # Verify token type if specified
            if token_type and payload.get("type") != token_type:
                logger.warning(f"Token type mismatch: expected {token_type}, got {payload.get('type')}")
                return None
            
            email: str = payload.get("sub")
            if email is None:
                logger.warning("Token missing 'sub' claim")
                return None
            
            token_data = TokenData(email=email)
            return token_data
            
        except jwt.ExpiredSignatureError:
            logger.warning("Token has expired")
            return None
        except jwt.JWTClaimsError as e:
            logger.warning(f"Token claims error: {e}")
            return None
        except JWTError as e:
            logger.warning(f"JWT error: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error verifying token: {e}")
            return None
    
    def blacklist_token(self, token: str) -> None:
        """
        Add token to blacklist (for logout)
        
        Args:
            token: Token to blacklist
        """
        try:
            # Decode to get expiration
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=[settings.ALGORITHM],
                options={"verify_exp": False}
            )
            # In production, store in Redis with expiration
            self._token_blacklist.add(token)
            logger.info("Token blacklisted")
        except Exception as e:
            logger.error(f"Error blacklisting token: {e}")
    
    def validate_password_strength(self, password: str) -> tuple[bool, Optional[str]]:
        """
        Validate password strength
        
        Args:
            password: Password to validate
        
        Returns:
            (is_valid, error_message)
        """
        return validate_password(password)
    
    def generate_password_reset_token(self, email: str) -> str:
        """
        Generate password reset token
        
        Args:
            email: User email
        
        Returns:
            Reset token string
        """
        data = {
            "sub": email,
            "purpose": "password_reset"
        }
        expires = timedelta(hours=1)  # Reset token expires in 1 hour
        return self.create_access_token(data, expires_delta=expires, token_type="reset")
    
    def verify_password_reset_token(self, token: str) -> Optional[str]:
        """
        Verify password reset token
        
        Args:
            token: Reset token
        
        Returns:
            Email if valid, None otherwise
        """
        token_data = self.verify_token(token, token_type="reset")
        if token_data and token_data.email:
            return token_data.email
        return None

# Global auth service instance
auth_service = AuthService()