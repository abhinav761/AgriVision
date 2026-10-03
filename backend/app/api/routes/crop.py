import logging
from fastapi import APIRouter, HTTPException
from backend.app.services.crop_service import CropService
from backend.app.schemas.crop import CropRecommendationRequest, CropRecommendationResponse

router = APIRouter(prefix="/crop", tags=["Crop Recommendation"])
crop_service = CropService()
logger = logging.getLogger(__name__)

@router.post("/recommend", response_model=CropRecommendationResponse)
async def recommend_crop(request: CropRecommendationRequest):
    try:
        return crop_service.recommend_crop(request)
    except Exception:
        logger.exception("Crop recommendation failed")
        raise HTTPException(status_code=500, detail="Crop recommendation is temporarily unavailable.")
