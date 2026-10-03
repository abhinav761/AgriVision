import math
from pydantic import BaseModel, Field, validator
from typing import List, Optional

class CropRecommendationRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=150, description="Nitrogen content in soil")
    phosphorus: float = Field(..., ge=0, le=150, description="Phosphorus content in soil")
    potassium: float = Field(..., ge=0, le=250, description="Potassium content in soil")
    temperature: float = Field(..., ge=10, le=50, description="Temperature in Celsius")
    humidity: float = Field(..., ge=10, le=100, description="Relative humidity in %")
    ph: float = Field(..., ge=3, le=11, description="Soil pH level")
    rainfall: float = Field(..., ge=0, le=400, description="Annual rainfall in mm")

    @validator('nitrogen', 'phosphorus', 'potassium', 'temperature', 'humidity', 'ph', 'rainfall')
    def check_nan(cls, v):
        if not math.isfinite(v):
            raise ValueError("Value cannot be NaN or Infinite")
        return v

class CropPrediction(BaseModel):
    crop: str
    confidence: Optional[float] = None

class CropRecommendationResponse(BaseModel):
    recommended_crop: str
    confidence: Optional[float] = None
    top_recommendations: List[CropPrediction]
    input_params: CropRecommendationRequest
