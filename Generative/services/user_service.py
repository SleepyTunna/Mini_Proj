import uuid
from datetime import datetime
from typing import Optional, Dict, Any
from google.cloud import firestore
from models.schemas import User, UserCreate, UserUpdate
from services.auth_service import auth_service
from utils.logging import get_logger
from utils.validation import validate_email, validate_skills, sanitize_input
from config.settings import settings
import os

logger = get_logger(__name__)

class UserService:
    """Enhanced service for handling user operations with Firestore"""
    
    def __init__(self):
        self.project_id = os.getenv("GOOGLE_CLOUD_PROJECT", "your-project-id")
        try:
            self.firestore_client = firestore.Client(project=self.project_id)
            logger.info("Firestore client initialized successfully")
        except Exception as e:
            logger.warning(f"Could not initialize Firestore client: {e}")
            self.firestore_client = None
    
    async def create_user(self, user_data: UserCreate) -> Optional[User]:
        """
        Create a new user with validation
        
        Args:
            user_data: User creation data
        
        Returns:
            Created User object
        
        Raises:
            ValueError: If validation fails
            Exception: If creation fails
        """
        if not self.firestore_client:
            raise Exception("Firestore not available")
        
        # Validate email
        is_valid, error_msg = validate_email(user_data.email)
        if not is_valid:
            logger.warning(f"Invalid email: {error_msg}")
            raise ValueError(f"Invalid email: {error_msg}")
        
        # Validate password
        is_valid, error_msg = auth_service.validate_password_strength(user_data.password)
        if not is_valid:
            logger.warning(f"Weak password: {error_msg}")
            raise ValueError(f"Weak password: {error_msg}")
        
        # Sanitize inputs
        full_name = sanitize_input(user_data.full_name, max_length=200)
        skills = sanitize_input(user_data.skills or "", max_length=2000)
        expertise = sanitize_input(user_data.expertise or "", max_length=50)
        
        # Check if user already exists
        existing_user = await self.get_user_by_email(user_data.email)
        if existing_user:
            logger.warning(f"User already exists: {user_data.email}")
            raise ValueError("User with this email already exists")
        
        # Create user document
        user_id = str(uuid.uuid4())
        now = datetime.utcnow()
        
        user_doc = {
            "id": user_id,
            "email": user_data.email.lower().strip(),
            "password_hash": auth_service.get_password_hash(user_data.password),
            "full_name": full_name,
            "skills": skills,
            "expertise": expertise,
            "created_at": now,
            "updated_at": now,
            "is_active": True,
            "email_verified": False
        }
        
        try:
            # Save to Firestore
            doc_ref = self.firestore_client.collection('users').document(user_id)
            doc_ref.set(user_doc)
            
            logger.info(f"User created successfully: {user_data.email}")
            
            # Return user without password hash
            return User(
                id=user_id,
                email=user_data.email.lower().strip(),
                full_name=full_name,
                skills=skills,
                expertise=expertise,
                created_at=now,
                updated_at=now
            )
        except Exception as e:
            logger.error(f"Error creating user: {e}")
            raise Exception(f"Failed to create user: {str(e)}")
    
    async def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """
        Get user by email with improved error handling
        
        Args:
            email: User email address
        
        Returns:
            User dictionary or None if not found
        """
        if not self.firestore_client:
            return None
        
        if not email:
            return None
        
        try:
            # Normalize email
            email = email.lower().strip()
            
            users_ref = self.firestore_client.collection('users')
            query = users_ref.where('email', '==', email).limit(1)
            results = query.get()
            
            for doc in results:
                user_data = doc.to_dict()
                # Remove password hash from returned data
                if user_data:
                    user_data.pop('password_hash', None)
                return user_data
            
            return None
        except Exception as e:
            logger.error(f"Error getting user by email: {e}")
            return None
    
    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        if not self.firestore_client:
            return None
        
        try:
            doc_ref = self.firestore_client.collection('users').document(user_id)
            doc = doc_ref.get()
            
            if doc.exists:
                user_data = doc.to_dict()
                return User(
                    id=user_data["id"],
                    email=user_data["email"],
                    full_name=user_data["full_name"],
                    skills=user_data.get("skills", ""),
                    expertise=user_data.get("expertise", ""),
                    created_at=user_data["created_at"],
                    updated_at=user_data["updated_at"]
                )
            
            return None
        except Exception as e:
            print(f"Error getting user by ID: {e}")
            return None
    
    async def update_user(self, user_id: str, user_update: UserUpdate) -> Optional[User]:
        """
        Update user information with validation
        
        Args:
            user_id: User ID
            user_update: User update data
        
        Returns:
            Updated User object
        
        Raises:
            ValueError: If validation fails
            Exception: If update fails
        """
        if not self.firestore_client:
            raise Exception("Firestore not available")
        
        if not user_id:
            raise ValueError("User ID is required")
        
        try:
            doc_ref = self.firestore_client.collection('users').document(user_id)
            doc = doc_ref.get()
            
            if not doc.exists:
                logger.warning(f"User not found: {user_id}")
                raise ValueError("User not found")
            
            # Prepare update data with sanitization
            update_data = {"updated_at": datetime.utcnow()}
            
            if user_update.full_name is not None:
                update_data["full_name"] = sanitize_input(
                    user_update.full_name,
                    max_length=200
                )
            
            if user_update.skills is not None:
                # Validate skills
                is_valid, error_msg = validate_skills(user_update.skills)
                if not is_valid:
                    raise ValueError(f"Invalid skills: {error_msg}")
                update_data["skills"] = sanitize_input(
                    user_update.skills,
                    max_length=2000
                )
            
            if user_update.expertise is not None:
                update_data["expertise"] = sanitize_input(
                    user_update.expertise,
                    max_length=50
                )
            
            # Update document
            doc_ref.update(update_data)
            
            logger.info(f"User updated successfully: {user_id}")
            
            # Return updated user
            return await self.get_user_by_id(user_id)
        except ValueError:
            raise
        except Exception as e:
            logger.error(f"Error updating user: {e}")
            raise Exception(f"Failed to update user: {str(e)}")
    
    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Authenticate user with email and password"""
        user_data = await self.get_user_by_email(email)
        if not user_data:
            return None
        
        if not auth_service.verify_password(password, user_data["password_hash"]):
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

# Global user service instance
user_service = UserService()