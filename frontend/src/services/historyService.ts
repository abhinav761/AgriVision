import { supabase } from '../lib/supabase';
import type { CropRecommendationRequest, CropRecommendationResponse, DiseasePredictionResponse } from '../types';

export type HistoryKind = 'crop' | 'disease';
export interface HistoryEntry {
  id: string;
  kind: HistoryKind;
  created_at: string;
  confidence: number | null;
  title: string;
  detail: string;
  inputs?: CropRecommendationRequest;
}

export async function saveCropPrediction(userId: string, input: CropRecommendationRequest, result: CropRecommendationResponse) {
  const { error } = await supabase.from('crop_predictions').insert({
    user_id: userId, ...input, recommended_crop: result.recommended_crop,
    confidence: result.confidence ?? null, alternatives: result.top_recommendations ?? [],
  });
  if (error) throw error;
}

export async function saveDiseasePrediction(userId: string, result: DiseasePredictionResponse) {
  const prediction = result.prediction;
  const { error } = await supabase.from('disease_predictions').insert({
    user_id: userId, predicted_class: prediction.class_name, plant: prediction.plant,
    disease: prediction.disease, confidence: prediction.confidence, top_predictions: result.top_predictions,
  });
  if (error) throw error;
}

export async function loadPredictionHistory(): Promise<HistoryEntry[]> {
  const [crops, diseases] = await Promise.all([
    supabase.from('crop_predictions').select('id,created_at,confidence,recommended_crop,nitrogen,ph,temperature,humidity,phosphorus,potassium,rainfall').order('created_at', { ascending: false }).limit(100),
    supabase.from('disease_predictions').select('id,created_at,confidence,plant,disease,predicted_class').order('created_at', { ascending: false }).limit(100),
  ]);
  if (crops.error) throw crops.error;
  if (diseases.error) throw diseases.error;
  const cropRows = (crops.data ?? []).map((row) => ({
    id: row.id, kind: 'crop' as const, created_at: row.created_at, confidence: row.confidence,
    title: row.recommended_crop, detail: `N ${row.nitrogen} · P ${row.phosphorus} · K ${row.potassium} · pH ${row.ph}`,
    inputs: { nitrogen: row.nitrogen, phosphorus: row.phosphorus, potassium: row.potassium, temperature: row.temperature, humidity: row.humidity, ph: row.ph, rainfall: row.rainfall },
  }));
  const diseaseRows = (diseases.data ?? []).map((row) => ({
    id: row.id, kind: 'disease' as const, created_at: row.created_at, confidence: row.confidence,
    title: row.disease, detail: `${row.plant} · ${row.predicted_class}`,
  }));
  return [...cropRows, ...diseaseRows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 100);
}
