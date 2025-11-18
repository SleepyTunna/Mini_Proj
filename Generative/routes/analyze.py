from fastapi import APIRouter, HTTPException, Depends
from models.schemas import AnalyzeRequest, AnalyzeResponse, CareerPath, RoadmapStep, Course, Certification, User
from services.ai_service import AIService
from dependencies import get_current_user
from utils.logging import get_logger
from utils.validation import validate_skills, validate_expertise
from middleware.rate_limit_middleware import rate_limit
from typing import Optional

logger = get_logger(__name__)
router = APIRouter(tags=["analyze"])

@router.post("/analyze", response_model=AnalyzeResponse)
@rate_limit("30/minute")  # Limit analysis requests
async def analyze_career_paths(
    request: AnalyzeRequest,
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    Analyze skills and expertise to generate career paths, roadmap, and courses.
    Can be used with or without authentication.
    
    Rate limited to 30 requests per minute
    """
    # Initialize AIService inside the function to ensure environment variables are loaded
    ai_service = AIService()
    
    try:
        # Use skills and expertise from request or user profile
        skills = request.skills or (current_user.skills if current_user else "")
        expertise = request.expertise or (current_user.expertise if current_user else "")
        
        if not skills or not expertise:
            raise HTTPException(
                status_code=400, 
                detail="Skills and expertise are required. Please provide them in the request or update your profile."
            )
        
        # Validate inputs
        is_valid, error_msg = validate_skills(skills)
        if not is_valid:
            raise HTTPException(status_code=400, detail=f"Invalid skills: {error_msg}")
        
        is_valid, error_msg = validate_expertise(expertise)
        if not is_valid:
            raise HTTPException(status_code=400, detail=f"Invalid expertise: {error_msg}")
        
        logger.info(f"Career analysis requested for skills: {skills[:50]}... expertise: {expertise}")
        
        # Generate analysis using AI service
        analysis = ai_service.generate_career_analysis(skills, expertise)
        
        # Convert to Pydantic models with error handling
        try:
            career_paths = [CareerPath(**path) for path in analysis["career_paths"]]
            selected_path = CareerPath(**analysis["selected_path"])
            roadmap = [RoadmapStep(**step) for step in analysis["roadmap"]]
            courses = [Course(**course) for course in analysis["courses"]]
            certifications = [Certification(**cert) for cert in analysis.get("certifications", [])]
        except Exception as e:
            logger.error(f"Error parsing analysis response: {e}")
            raise HTTPException(
                status_code=500,
                detail="Error processing analysis results. Please try again."
            )
        
        # Ensure all certifications have proper URLs
        for cert in certifications:
            if not cert.url or cert.url == "":
                # Provide a default search URL if no specific URL is provided
                cert.url = f"https://www.google.com/search?q={cert.name.replace(' ', '+')}+certification+{cert.provider.replace(' ', '+')}"
        
        logger.info("Career analysis completed successfully")
        
        return AnalyzeResponse(
            career_paths=career_paths,
            selected_path=selected_path,
            roadmap=roadmap,
            courses=courses,
            certifications=certifications
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing career paths: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="An error occurred during analysis. Please try again later."
        )