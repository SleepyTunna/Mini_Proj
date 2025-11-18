"""
Caching utilities with async support
"""
from typing import Any, Optional, Callable
from functools import wraps
from datetime import datetime, timedelta
from cachetools import TTLCache
import hashlib
import json


class CacheManager:
    """
    Simple in-memory cache manager with TTL support
    """
    
    def __init__(self, maxsize: int = 1000, ttl: int = 3600):
        """
        Initialize cache manager
        
        Args:
            maxsize: Maximum number of cached items
            ttl: Time to live in seconds (default: 1 hour)
        """
        self.cache = TTLCache(maxsize=maxsize, ttl=ttl)
    
    def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        return self.cache.get(key)
    
    def set(self, key: str, value: Any) -> None:
        """Set value in cache"""
        self.cache[key] = value
    
    def delete(self, key: str) -> None:
        """Delete value from cache"""
        if key in self.cache:
            del self.cache[key]
    
    def clear(self) -> None:
        """Clear all cache"""
        self.cache.clear()
    
    def has(self, key: str) -> bool:
        """Check if key exists in cache"""
        return key in self.cache


def cache_key(*args, **kwargs) -> str:
    """
    Generate cache key from function arguments
    
    Args:
        *args: Positional arguments
        **kwargs: Keyword arguments
    
    Returns:
        Cache key string
    """
    # Create a stable representation of arguments
    key_data = {
        "args": args,
        "kwargs": sorted(kwargs.items())
    }
    
    # Convert to JSON string and hash
    key_str = json.dumps(key_data, sort_keys=True, default=str)
    return hashlib.md5(key_str.encode()).hexdigest()


def cached(ttl: int = 3600, maxsize: int = 1000):
    """
    Decorator to cache function results
    
    Args:
        ttl: Time to live in seconds
        maxsize: Maximum cache size
    
    Usage:
        @cached(ttl=1800)
        def expensive_function(arg1, arg2):
            return result
    """
    cache = CacheManager(maxsize=maxsize, ttl=ttl)
    
    def decorator(func: Callable):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Generate cache key
            key = f"{func.__name__}:{cache_key(*args, **kwargs)}"
            
            # Check cache
            cached_result = cache.get(key)
            if cached_result is not None:
                return cached_result
            
            # Execute function
            result = func(*args, **kwargs)
            
            # Store in cache
            cache.set(key, result)
            
            return result
        
        return wrapper
    return decorator


# Global cache instance
default_cache = CacheManager(maxsize=1000, ttl=3600)


