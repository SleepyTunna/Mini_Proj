"""
Currency conversion utilities with real-time exchange rate support
"""
import re
import requests
from typing import Optional
from functools import lru_cache
from datetime import datetime, timedelta
import os

# Cache exchange rate for 1 hour
EXCHANGE_RATE_CACHE = {"rate": None, "timestamp": None, "ttl": timedelta(hours=1)}


@lru_cache(maxsize=1)
def get_exchange_rate(force_refresh: bool = False) -> float:
    """
    Get USD to INR exchange rate with caching
    Falls back to a reasonable default if API is unavailable
    """
    # Check cache first
    if not force_refresh and EXCHANGE_RATE_CACHE["rate"]:
        cache_age = datetime.now() - EXCHANGE_RATE_CACHE["timestamp"]
        if cache_age < EXCHANGE_RATE_CACHE["ttl"]:
            return EXCHANGE_RATE_CACHE["rate"]
    
    # Try to fetch real-time rate from free API
    try:
        # Using exchangerate-api.com (free tier)
        response = requests.get(
            "https://api.exchangerate-api.com/v4/latest/USD",
            timeout=5
        )
        if response.status_code == 200:
            data = response.json()
            rate = data.get("rates", {}).get("INR", 83.0)
            EXCHANGE_RATE_CACHE["rate"] = rate
            EXCHANGE_RATE_CACHE["timestamp"] = datetime.now()
            return rate
    except Exception:
        pass
    
    # Fallback to environment variable or default
    env_rate = os.getenv("USD_TO_INR_RATE")
    if env_rate:
        try:
            rate = float(env_rate)
            EXCHANGE_RATE_CACHE["rate"] = rate
            EXCHANGE_RATE_CACHE["timestamp"] = datetime.now()
            return rate
        except ValueError:
            pass
    
    # Default fallback rate (updated periodically)
    default_rate = 83.0
    EXCHANGE_RATE_CACHE["rate"] = default_rate
    EXCHANGE_RATE_CACHE["timestamp"] = datetime.now()
    return default_rate


def format_inr(amount: float) -> str:
    """
    Format INR amount in Indian numbering system (lakhs/crores)
    """
    if amount >= 10000000:  # 1 crore or more
        crores = amount // 10000000
        lakhs = (amount % 10000000) // 100000
        if lakhs > 0:
            return f"₹{crores}.{lakhs:02d} crores"
        else:
            return f"₹{crores} crores"
    elif amount >= 100000:  # 1 lakh or more
        lakhs = amount // 100000
        thousands = (amount % 100000) // 1000
        if thousands > 0:
            return f"₹{lakhs}.{thousands:02d} lakhs"
        else:
            return f"₹{lakhs} lakhs"
    else:
        # Format with commas for amounts less than 1 lakh
        return f"₹{amount:,.0f}"


def convert_usd_to_inr(usd_range: str, use_real_time: bool = True) -> str:
    """
    Convert USD salary range to INR with improved formatting
    
    Args:
        usd_range: String like '$60,000 - $120,000' or '$100K - $200K'
        use_real_time: Whether to use real-time exchange rate
    
    Returns:
        String like '₹49.80 lakhs - ₹99.60 lakhs'
    """
    if not usd_range or not isinstance(usd_range, str):
        return usd_range
    
    # Get exchange rate
    exchange_rate = get_exchange_rate(force_refresh=use_real_time)
    
    # Enhanced regex to handle various formats: $60,000, $100K, $1.5M, etc.
    patterns = [
        r'\$([0-9,]+(?:\.\d+)?)\s*[Kk]',  # $100K format
        r'\$([0-9,]+(?:\.\d+)?)\s*[Mm]',  # $1.5M format
        r'\$([0-9,]+(?:\.\d+)?)',         # Standard $60,000 format
    ]
    
    numbers = []
    for pattern in patterns:
        matches = re.findall(pattern, usd_range)
        if matches:
            for match in matches:
                # Remove commas and convert
                num_str = match.replace(',', '')
                try:
                    num = float(num_str)
                    # Convert K to thousands, M to millions
                    if 'K' in usd_range.upper() or 'k' in usd_range:
                        num *= 1000
                    elif 'M' in usd_range.upper() or 'm' in usd_range:
                        num *= 1000000
                    numbers.append(num)
                except ValueError:
                    continue
            if numbers:
                break
    
    # Fallback to original pattern if no matches
    if not numbers:
        numbers = re.findall(r'\$([0-9,]+)', usd_range)
        numbers = [int(n.replace(',', '')) for n in numbers]
    
    if len(numbers) >= 2:
        try:
            usd_min = float(numbers[0])
            usd_max = float(numbers[1])
            
            # Convert to INR
            inr_min = usd_min * exchange_rate
            inr_max = usd_max * exchange_rate
            
            return f"{format_inr(inr_min)} - {format_inr(inr_max)}"
        except (ValueError, IndexError):
            return usd_range
    
    elif len(numbers) == 1:
        try:
            usd_amount = float(numbers[0])
            inr_amount = usd_amount * exchange_rate
            return format_inr(inr_amount)
        except ValueError:
            return usd_range
    
    return usd_range  # Return original if parsing fails


