import apiClient from '../api/client';
import type { DiseasePredictionResponse } from '../types';

export const diseaseService = {
  async predict(formData: FormData): Promise<DiseasePredictionResponse> {
    const response = await apiClient.post('/api/v1/disease/predict', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
