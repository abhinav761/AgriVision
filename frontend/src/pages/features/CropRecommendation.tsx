import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sprout, ArrowRight, Info, AlertCircle } from 'lucide-react';
import { cropService } from '../../services/cropService';
import type { CropRecommendationResponse } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { saveCropPrediction } from '../../services/historyService';
import { apiErrorMessage } from '../../api/client';

export default function CropRecommendation() {
  const { user } = useAuth();
  const [step, setStep] = useState<'inputs' | 'analyzing' | 'result'>('inputs');
  const [formData, setFormData] = useState({
    nitrogen: '', phosphorus: '', potassium: '',
    temperature: '', humidity: '', ph: '', rainfall: ''
  });
  const [result, setResult] = useState<CropRecommendationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateInputs = () => {
    const ranges = {
      nitrogen: [0, 150], phosphorus: [0, 150], potassium: [0, 250],
      temperature: [10, 50], humidity: [10, 100], ph: [3, 11], rainfall: [0, 400]
    };

    for (const [key, value] of Object.entries(formData)) {
      const num = parseFloat(value);
      if (isNaN(num)) return { error: `Please enter a valid number for ${key}` };
      const [min, max] = ranges[key as keyof typeof ranges] || [0, Infinity];
      if (num < min || num > max) {
        return { error: `Value for ${key} should be between ${min} and ${max}` };
      }
    }
    return { valid: true };
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateInputs();
    if (validation.error) {
      setError(validation.error);
      return;
    }

    setStep('analyzing');

    try {
      const payload = {
        nitrogen: parseFloat(formData.nitrogen),
        phosphorus: parseFloat(formData.phosphorus),
        potassium: parseFloat(formData.potassium),
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        ph: parseFloat(formData.ph),
        rainfall: parseFloat(formData.rainfall),
      };

      const data = await cropService.recommend(payload);
      setResult(data);
      setStep('result');
      if (user) saveCropPrediction(user.id, payload, data).catch((persistenceError: unknown) => {
        console.error('Crop prediction succeeded but history persistence failed:', persistenceError);
      });
    } catch (err: unknown) {
      setError(apiErrorMessage(err, 'The recommendation could not be completed. Please try again.'));
      setStep('inputs');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 text-current">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Crop Recommendation</h1>
        <p className="opacity-60">Enter your soil and climate parameters to find the perfect crop for your land.</p>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-8">
        {step === 'inputs' && (
          <motion.form
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onSubmit={handleAnalyze}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {error && (
              <div className="md:col-span-2 p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm flex gap-3 items-center">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Nitrogen (N)</span>
                <input
                  type="number" required className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.nitrogen} onChange={e => setFormData({...formData, nitrogen: e.target.value})}
                />
              </label>
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Phosphorus (P)</span>
                <input
                  type="number" required className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.phosphorus} onChange={e => setFormData({...formData, phosphorus: e.target.value})}
                />
              </label>
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Potassium (K)</span>
                <input
                  type="number" required className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.potassium} onChange={e => setFormData({...formData, potassium: e.target.value})}
                />
              </label>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Temperature (°C)</span>
                <input
                  type="number" required className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.temperature} onChange={e => setFormData({...formData, temperature: e.target.value})}
                />
              </label>
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Humidity (%)</span>
                <input
                  type="number" required className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.humidity} onChange={e => setFormData({...formData, humidity: e.target.value})}
                />
              </label>
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">pH Level</span>
                <input
                  type="number" required step="0.1" className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.ph} onChange={e => setFormData({...formData, ph: e.target.value})}
                />
              </label>
              <label className="block">
                <span className="text-sm opacity-60 mb-2 block">Rainfall (mm)</span>
                <input
                  type="number" required step="0.1" className="w-full p-3 rounded-xl bg-white/5 border border-white/10 focus:border-premium-emerald outline-none transition-all"
                  value={formData.rainfall} onChange={e => setFormData({...formData, rainfall: e.target.value})}
                />
              </label>
            </div>

            <div className="md:col-span-2 pt-6">
              <button
                type="submit"
                className="w-full py-4 bg-premium-emerald text-white rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
              >
                Analyze Soil <ArrowRight size={20} />
              </button>
            </div>
          </motion.form>
        )}

        {step === 'analyzing' && (
          <div className="py-20 text-center">
            <div className="w-16 h-16 border-4 border-premium-gold border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <h3 className="text-2xl font-bold mb-2">Calculating Suitability...</h3>
            <p className="opacity-60">Comparing your soil data with 22 optimal crop profiles</p>
          </div>
        )}

        {step === 'result' && result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 rounded-full bg-premium-gold/20 text-premium-gold">
                <Sprout size={48} />
              </div>
            </div>
            <h3 className="text-sm opacity-60 mb-2">Recommended Crop</h3>
            <h2 className="text-5xl font-black mb-8 text-premium-gold">{result.recommended_crop}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs opacity-50 mb-1">Confidence</p>
                <p className="text-xl font-bold">{result.confidence ? `${(result.confidence * 100).toFixed(1)}%` : 'N/A'}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs opacity-50 mb-1">Suitability</p>
                <p className="text-xl font-bold">High</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs opacity-50 mb-1">Target</p>
                <p className="text-xl font-bold">Optimal</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-premium-emerald/10 border border-premium-emerald/20 text-left flex gap-4">
              <Info className="shrink-0 text-premium-emerald" />
              <div className="space-y-3">
                <h4 className="font-bold">AI Insight</h4>
                <p className="text-sm opacity-70">
                  Based on the input parameters, {result.recommended_crop} is the most suitable crop.
                  The soil nutrients and climate conditions are highly compatible with this species.
                </p>
              </div>
            </div>

            <button
              onClick={() => setStep('inputs')}
              className="mt-10 px-8 py-3 rounded-full border border-white/20 hover:bg-white/10 transition-all"
            >
              New Recommendation
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
