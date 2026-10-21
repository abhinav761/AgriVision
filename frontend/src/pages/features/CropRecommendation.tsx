import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowRight, ChevronLeft, LoaderCircle, MessageCircle, Sprout } from 'lucide-react';
import { cropService } from '../../services/cropService';
import type { CropRecommendationResponse, CropRecommendationRequest } from '../../types';
import { useAuth } from '../../context/useAuth';
import { saveCropPrediction } from '../../services/historyService';
import { apiErrorMessage } from '../../api/client';

const parameters = [
  { key: 'nitrogen', label: 'Nitrogen', symbol: 'N', unit: 'mg/kg', min: 0, max: 150, step: '1' },
  { key: 'phosphorus', label: 'Phosphorus', symbol: 'P', unit: 'mg/kg', min: 0, max: 150, step: '1' },
  { key: 'potassium', label: 'Potassium', symbol: 'K', unit: 'mg/kg', min: 0, max: 250, step: '1' },
  { key: 'temperature', label: 'Temperature', symbol: 'T', unit: '°C', min: 10, max: 50, step: '0.1' },
  { key: 'humidity', label: 'Humidity', symbol: 'RH', unit: '%', min: 10, max: 100, step: '0.1' },
  { key: 'ph', label: 'Soil pH', symbol: 'pH', unit: 'scale', min: 3, max: 11, step: '0.1' },
  { key: 'rainfall', label: 'Rainfall', symbol: 'R', unit: 'mm', min: 0, max: 400, step: '0.1' },
] as const;

type ParameterKey = keyof CropRecommendationRequest;
type FormState = Record<ParameterKey, string>;

export default function CropRecommendation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [formData, setFormData] = useState<FormState>({ nitrogen: '', phosphorus: '', potassium: '', temperature: '', humidity: '', ph: '', rainfall: '' });
  const [result, setResult] = useState<CropRecommendationResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const payload: CropRecommendationRequest = {
      nitrogen: Number(formData.nitrogen),
      phosphorus: Number(formData.phosphorus),
      potassium: Number(formData.potassium),
      temperature: Number(formData.temperature),
      humidity: Number(formData.humidity),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
    };
    for (const parameter of parameters) {
      const value = payload[parameter.key];
      if (!Number.isFinite(value) || value < parameter.min || value > parameter.max) {
        setError(`${parameter.label} must be between ${parameter.min} and ${parameter.max} ${parameter.unit === 'scale' ? '' : parameter.unit}.`.trim());
        return;
      }
    }

    setAnalyzing(true);
    try {
      const data = await cropService.recommend(payload);
      setResult(data);
      if (user) void saveCropPrediction(user.id, payload, data).catch((persistenceError: unknown) => {
        console.error('Crop prediction succeeded but history persistence failed:', persistenceError);
      });
    } catch (cause) {
      setError(apiErrorMessage(cause, 'The recommendation could not be completed. Please try again.'));
    } finally { setAnalyzing(false); }
  };

  const reset = () => { setResult(null); setError(null); };

  return (
    <div className="page-content crop-page">
      <header className="page-header"><p className="eyebrow">Soil &amp; climate · Crop suitability</p><h1 className="display-type">Find a stronger fit.</h1><p>Enter the conditions from your field to request crop recommendations from the model.</p></header>
      {result ? <motion.section className="crop-result-layout" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .28 }} aria-live="polite">
        <div className="crop-result-primary"><p className="eyebrow">Top model recommendation</p><Sprout size={23} /><h2 className="display-type">{result.recommended_crop}</h2><div className="crop-confidence"><span>Model confidence</span><strong>{result.confidence != null ? `${(result.confidence * 100).toFixed(1)}%` : 'Not provided'}</strong></div></div>
        <div className="crop-result-detail"><div className="section-title-row"><div><p className="eyebrow">Comparison</p><h2>Other model rankings</h2></div><button className="button-quiet" type="button" onClick={reset}><ChevronLeft size={15} /> Edit field values</button></div>
          <div className="crop-ranking-list">{result.top_recommendations.map((candidate, index) => <div className="crop-ranking" key={candidate.crop}><div className="crop-ranking-title"><span><b>{String(index + 1).padStart(2, '0')}</b>{candidate.crop}</span><strong>{candidate.confidence != null ? `${(candidate.confidence * 100).toFixed(1)}%` : '—'}</strong></div><div className="ranking-track"><span style={{ width: `${Math.max(0, Math.min(100, (candidate.confidence ?? 0) * 100))}%` }} /></div></div>)}</div>
          <p className="input-summary">Based on your inputs: N {result.input_params.nitrogen}, P {result.input_params.phosphorus}, K {result.input_params.potassium} · {result.input_params.temperature}°C · {result.input_params.humidity}% RH · pH {result.input_params.ph} · {result.input_params.rainfall} mm rainfall.</p>
          <button className="button-primary" type="button" onClick={() => navigate('/assistant', { state: { initialMessage: 'Please explain this crop recommendation, how the field conditions affect it, and what I should consider before planting.', context: { crop_recommendation: result } } })}><MessageCircle size={16} /> Ask the assistant about this report</button>
        </div>
      </motion.section> : <section className="crop-form-panel">
        <div className="crop-form-intro"><span className="crop-form-mark"><Sprout size={19} /></span><div><h2>Field conditions</h2><p>Enter your current soil and climate measurements.</p></div></div>
        <form onSubmit={(event) => void handleAnalyze(event)}>
          {error && <p className="form-error crop-form-error" role="alert"><AlertCircle size={16} />{error}</p>}
          <fieldset className="crop-fieldset"><legend>Soil nutrients</legend><div className="crop-fields">
            {parameters.slice(0, 3).map((parameter) => <label className="field-label" htmlFor={`crop-${parameter.key}`} key={parameter.key}><span className="field-heading"><b>{parameter.symbol}</b>{parameter.label}<small>{parameter.unit}</small></span><input id={`crop-${parameter.key}`} className="field-input" type="number" inputMode="decimal" min={parameter.min} max={parameter.max} step={parameter.step} required value={formData[parameter.key]} onChange={(event) => setFormData((current) => ({ ...current, [parameter.key]: event.target.value }))} placeholder={`${parameter.min}–${parameter.max}`} /></label>)}
          </div></fieldset>
          <fieldset className="crop-fieldset"><legend>Growing conditions</legend><div className="crop-fields crop-fields-four">
            {parameters.slice(3).map((parameter) => <label className="field-label" htmlFor={`crop-${parameter.key}`} key={parameter.key}><span className="field-heading"><b>{parameter.symbol}</b>{parameter.label}<small>{parameter.unit}</small></span><input id={`crop-${parameter.key}`} className="field-input" type="number" inputMode="decimal" min={parameter.min} max={parameter.max} step={parameter.step} required value={formData[parameter.key]} onChange={(event) => setFormData((current) => ({ ...current, [parameter.key]: event.target.value }))} placeholder={`${parameter.min}–${parameter.max}`} /></label>)}
          </div></fieldset>
          <div className="crop-submit-row"><p>Recommendations are based on the values submitted to the model.</p><button type="submit" className="button-primary" disabled={analyzing}>{analyzing ? <><LoaderCircle size={16} className="spin" /> Analyzing conditions…</> : <>Get recommendations <ArrowRight size={16} /></>}</button></div>
        </form>
      </section>}
    </div>
  );
}
