from pydantic import BaseModel
from typing import List

class DiseasePrediction(BaseModel):
    class_name: str
    plant: str
    disease: str
    confidence: float

class DiseasePredictionResponse(BaseModel):
    prediction: DiseasePrediction
    top_predictions: List[DiseasePrediction]
