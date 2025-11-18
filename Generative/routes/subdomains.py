"""
Subdomains API Route - Fetch subdomains using Gemini AI
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import json
import re
from services.ai_service import AIService
from utils.logging import get_logger
from dependencies import get_current_user

logger = get_logger(__name__)
router = APIRouter(prefix="/api/subdomains", tags=["subdomains"])

# Initialize AI Service
ai_service = AIService()

class SubdomainRequest(BaseModel):
    category: str
    field: str

class SubdomainResponse(BaseModel):
    subdomains: List[str]
    category: str
    field: str
    source: str  # "ai" or "static"

@router.post("/fetch", response_model=SubdomainResponse)
async def fetch_subdomains(
    request: SubdomainRequest,
    user: Optional[dict] = Depends(get_current_user)
):
    """
    Fetch subdomains for a given category and field using Gemini AI.
    Falls back to static data if AI is unavailable.
    """
    try:
        logger.info(f"Fetching subdomains for category: {request.category}, field: {request.field}")
        
        # Use Gemini AI to generate subdomains
        prompt = f"""You are a career guidance expert. For the field "{request.field}" in the category "{request.category}", 
        provide a comprehensive list of 10-15 specialized subdomains or specializations that students can pursue.

        Return ONLY a JSON array of subdomain names, nothing else. Each subdomain should be:
        - Specific and actionable
        - Relevant to the field
        - Career-oriented
        - Between 2-5 words

        Example format: ["Subdomain 1", "Subdomain 2", "Subdomain 3"]

        Field: {request.field}
        Category: {request.category}
        """

        try:
            # Try to get subdomains from Gemini AI (synchronous method)
            logger.info("Calling Gemini AI to generate subdomains...")
            response = ai_service._generate_with_fallback_ai(prompt)
            logger.info(f"AI Response received: {response[:200]}...")
            
            # Parse the response - it should be a JSON array
            # Extract JSON array from response
            json_match = re.search(r'\[.*?\]', response, re.DOTALL)
            if json_match:
                subdomains_json = json_match.group(0)
                try:
                    subdomains = json.loads(subdomains_json)
                    
                    # Validate it's a list of strings
                    if isinstance(subdomains, list) and all(isinstance(s, str) for s in subdomains):
                        logger.info(f"✅ Successfully fetched {len(subdomains)} subdomains from AI (JSON format)")
                        return SubdomainResponse(
                            subdomains=subdomains,
                            category=request.category,
                            field=request.field,
                            source="ai"
                        )
                except json.JSONDecodeError as e:
                    logger.warning(f"JSON parsing failed: {e}, trying alternative parsing")
            
            # If parsing failed, try to extract list items
            lines = [line.strip() for line in response.split('\n') if line.strip()]
            subdomains = []
            for line in lines:
                # Remove numbering, bullets, etc.
                cleaned = re.sub(r'^[\d\-•\*\.\s]+', '', line).strip()
                cleaned = re.sub(r'^["\']|["\']$', '', cleaned)  # Remove quotes
                # Remove markdown code blocks
                cleaned = re.sub(r'^```.*?```', '', cleaned, flags=re.DOTALL)
                cleaned = cleaned.strip()
                if cleaned and len(cleaned) > 3 and cleaned not in ['json', '```']:
                    subdomains.append(cleaned)
            
            if subdomains:
                logger.info(f"✅ Successfully parsed {len(subdomains)} subdomains from AI response (text format)")
                return SubdomainResponse(
                    subdomains=subdomains[:15],  # Limit to 15
                    category=request.category,
                    field=request.field,
                    source="ai"
                )
            else:
                logger.warning("No subdomains could be extracted from AI response")
            
        except Exception as e:
            logger.warning(f"AI subdomain generation failed: {e}, falling back to static data", exc_info=True)
        
        # Fallback to empty list - frontend will use static data
        logger.warning("No subdomains found, returning empty list")
        return SubdomainResponse(
            subdomains=[],
            category=request.category,
            field=request.field,
            source="static"
        )
        
    except Exception as e:
        logger.error(f"Error fetching subdomains: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch subdomains: {str(e)}"
        )

