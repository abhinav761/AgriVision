import logging
from fastapi import APIRouter, HTTPException, UploadFile, File
from backend.app.services.disease_service import DiseaseService
from backend.app.schemas.disease import DiseasePredictionResponse

router = APIRouter(prefix="/disease", tags=["Disease Detection"])
disease_service = DiseaseService()
logger = logging.getLogger(__name__)

@router.post("/predict", response_model=DiseasePredictionResponse)
def predict_disease(file: UploadFile = File(...)):
    # 1. Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"Unsupported image type. Allowed: {allowed_types}")

    # 2. Validate file size (e.g., 10MB max)
    # FastAPI runs regular ``def`` routes in its worker thread pool. Model loading
    # and inference are synchronous and must not block the event loop.
    contents = file.file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size exceeds 10MB limit")

    try:
        return disease_service.predict_disease(contents)
    except Exception:
        logger.exception("Disease prediction failed")
        raise HTTPException(status_code=500, detail="Disease detection is temporarily unavailable.")
