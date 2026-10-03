import apiClient from '../api/client';
import type { CropRecommendationRequest, CropRecommendationResponse } from '../types';

export const cropService = {
  async recommend(data: CropRecommendationRequest): Promise<CropRecommendationResponse> {
    const response = await apiClient.post('/api/v1/crop/recommend', data);
    return response.data;
  },
};
