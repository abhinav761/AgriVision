from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRouter
import os

from backend.app.api.routes import crop, disease, rag

app = FastAPI(
    title="AgriVision AI Backend",
    description="AI-powered agricultural assistance API for disease detection and crop recommendation",
    version="1.0.0"
)

# CORS Configuration
# In production, these should be loaded from environment variables
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Versioning
api_router = APIRouter(prefix="/api/v1")
api_router.include_router(crop.router)
api_router.include_router(disease.router)
api_router.include_router(rag.router, prefix="/rag", tags=["RAG"])
app.include_router(api_router)

@app.get("/health")
async def health_check():
    # Readiness checks stay lightweight; model weights load on the first prediction.
    from pathlib import Path
    crop_ok = Path("ml/crop_recommendation/models/crop_recommendation_model.joblib").is_file()
    disease_ok = Path("ml/disease_detection/checkpoints/best_model.pth").is_file()

    status = "ok" if (crop_ok and disease_ok) else "degraded"
    return {
        "status": status,
        "models": {
            "crop_recommendation": crop_ok,
            "disease_detection": disease_ok
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
