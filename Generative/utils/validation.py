"""
Validation and sanitization utilities
"""
import re
from typing import Optional
from email_validator import validate_email as validate_email_lib, EmailNotValidError
import bleach


def validate_email(email: str) -> tuple[bool, Optional[str]]:
    """
    Validate email address with proper error messages
    
    Returns:
        (is_valid, error_message)
    """
    if not email or not isinstance(email, str):
        return False, "Email is required"
    
    email = email.strip().lower()
    
    if len(email) > 254:
        return False, "Email address is too long (max 254 characters)"
    
    try:
        # Use email-validator library for proper validation
        validation = validate_email_lib(email, check_deliverability=False)
        return True, None
    except EmailNotValidError as e:
        return False, str(e)


def validate_password(password: str) -> tuple[bool, Optional[str]]:
    """
    Validate password strength
    
    Requirements:
    - At least 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one digit
    - At least one special character
    
    Returns:
        (is_valid, error_message)
    """
    if not password:
        return False, "Password is required"
    
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if len(password) > 128:
        return False, "Password is too long (max 128 characters)"
    
    errors = []
    
    if not re.search(r'[A-Z]', password):
        errors.append("one uppercase letter")
    
    if not re.search(r'[a-z]', password):
        errors.append("one lowercase letter")
    
    if not re.search(r'\d', password):
        errors.append("one digit")
    
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        errors.append("one special character")
    
    if errors:
        return False, f"Password must contain at least {', '.join(errors)}"
    
    return True, None


def sanitize_input(text: str, max_length: Optional[int] = None, allow_html: bool = False) -> str:
    """
    Sanitize user input to prevent XSS and other attacks
    
    Args:
        text: Input text to sanitize
        max_length: Maximum length (truncate if longer)
        allow_html: Whether to allow HTML tags (default: False)
    
    Returns:
        Sanitized text
    """
    if not text or not isinstance(text, str):
        return ""
    
    # Strip whitespace
    text = text.strip()
    
    # Truncate if too long
    if max_length and len(text) > max_length:
        text = text[:max_length]
    
    # Remove HTML if not allowed
    if not allow_html:
        # Use bleach to sanitize HTML
        text = bleach.clean(text, tags=[], strip=True)
    
    # Remove control characters except newlines and tabs
    text = re.sub(r'[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]', '', text)
    
    return text


def validate_skills(skills: str) -> tuple[bool, Optional[str]]:
    """
    Validate skills input
    
    Returns:
        (is_valid, error_message)
    """
    if not skills:
        return False, "Skills are required"
    
    skills = sanitize_input(skills, max_length=2000)
    
    if len(skills) < 3:
        return False, "Skills must be at least 3 characters long"
    
    # Check for suspicious patterns
    if re.search(r'<script|javascript:|onerror=|onload=', skills, re.IGNORECASE):
        return False, "Invalid characters detected in skills"
    
    return True, None


def validate_expertise(expertise: str) -> tuple[bool, Optional[str]]:
    """
    Validate expertise level
    
    Returns:
        (is_valid, error_message)
    """
    if not expertise:
        return False, "Expertise level is required"
    
    valid_levels = ["beginner", "intermediate", "advanced", "expert"]
    
    if expertise.lower() not in valid_levels:
        return False, f"Expertise must be one of: {', '.join(valid_levels)}"
    
    return True, None


