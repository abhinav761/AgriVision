export interface DiseasePrediction {
  class_name: string;
  plant: string;
  disease: string;
  confidence: number;
}

export interface DiseasePredictionResponse {
  prediction: DiseasePrediction;
  top_predictions: DiseasePrediction[];
}

export interface CropRecommendationRequest {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface CropPrediction {
  crop: string;
  confidence?: number;
}

export interface CropRecommendationResponse {
  recommended_crop: string;
  confidence?: number;
  top_recommendations: CropPrediction[];
  input_params: CropRecommendationRequest;
}

export interface ProfileRecord {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}
