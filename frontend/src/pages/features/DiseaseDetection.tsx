import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, CheckCircle2, AlertCircle, FileText, BrainCircuit } from 'lucide-react';
import { diseaseService } from '../../services/diseaseService';
import type { DiseasePredictionResponse } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { saveDiseasePrediction } from '../../services/historyService';
import { apiErrorMessage } from '../../api/client';

export default function DiseaseDetection() {
  const { user } = useAuth();
  const [state, setState] = useState<{
    status: 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error',
    result?: DiseasePredictionResponse,
    error?: string
  }>({
    status: 'idle'
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];

    // Frontend Validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setState({ status: 'error', error: 'Unsupported image type. Please upload a JPEG, PNG or WebP image.' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setState({ status: 'error', error: 'Image size exceeds the 10MB limit.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setState({ status: 'uploading' });

    try {
      // Actual API call
      setState({ status: 'analyzing' });
      const result = await diseaseService.predict(formData);
      setState({ status: 'completed', result });
      if (user) saveDiseasePrediction(user.id, result).catch((persistenceError: unknown) => {
        console.error('Disease prediction succeeded but history persistence failed:', persistenceError);
      });
    } catch (err: unknown) {
      setState({
        status: 'error',
        error: apiErrorMessage(err, 'The scan could not be completed. Check your connection and try again.'),
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 text-current">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Plant Disease Detection</h1>
        <p className="opacity-60">Upload a clear image of the plant leaf to receive an instant AI diagnosis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div className="space-y-6">
          <div
            className={`relative h-64 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-6 cursor-pointer
              ${state.status === 'idle' ? 'border-white/20 hover:border-premium-emerald' : 'border-premium-emerald bg-premium-emerald/10'}`}
            onClick={() => document.getElementById('file-upload')?.click()}
          >
            <input
              id="file-upload"
              type="file"
              className="hidden"
              onChange={handleUpload}
              accept="image/jpeg, image/png, image/webp"
            />

            <AnimatePresence mode="wait">
              {state.status === 'idle' && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <Upload className="mx-auto mb-4 text-premium-emerald" size={48} />
                  <p className="font-medium">Click or Drag leaf image here</p>
                  <p className="text-sm opacity-50">Supports JPG, PNG, WebP (Max 10MB)</p>
                </motion.div>
              )}

              {state.status === 'uploading' && (
                <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <div className="w-12 h-12 border-4 border-premium-emerald border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="font-medium">Uploading to Cloud...</p>
                </motion.div>
              )}

              {state.status === 'analyzing' && (
                <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <div className="relative w-16 h-16 mx-auto mb-4">
                    <div className="absolute inset-0 border-4 border-premium-emerald rounded-full animate-ping opacity-20" />
                    <BrainCircuit className="relative z-10 text-premium-emerald" size={32} />
                  </div>
                  <p className="font-medium">AI Analyzing Patterns...</p>
                  <p className="text-xs opacity-50 animate-pulse">Scanning leaf venation and spots</p>
                </motion.div>
              )}

              {state.status === 'error' && (
                <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-red-400">
                  <AlertCircle className="mx-auto mb-4" size={48} />
                  <p className="font-medium">Analysis Failed</p>
                  <p className="text-sm opacity-70">{state.error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-6">
          <AnimatePresence>
            {state.status === 'completed' ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md"
              >
                <div className="flex items-center gap-3 mb-6">
                  <CheckCircle2 className="text-premium-emerald" />
                  <h3 className="text-2xl font-bold">Diagnosis Ready</h3>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-end border-b border-white/10 pb-4">
                    <div>
                      <p className="text-sm opacity-50 mb-1">Detected Plant</p>
                      <p className="text-xl font-bold">{state.result?.prediction.plant}</p>
                      <p className="text-sm opacity-60">Disease: {state.result?.prediction.disease}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm opacity-50 mb-1">Confidence</p>
                      <p className="text-2xl font-bold">{((state.result?.prediction.confidence ?? 0) * 100).toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm opacity-50">Alternative Candidates</p>
                    <div className="space-y-2">
                      {state.result?.top_predictions.slice(1).map((pred, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10 text-sm">
                          <span>{pred.plant} - {pred.disease}</span>
                          <span className="font-mono opacity-60">{(pred.confidence * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setState({ status: 'idle' })}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all font-medium"
                  >
                    Analyze Another Leaf
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 rounded-3xl border border-dashed border-white/10 opacity-40 text-center">
                <FileText size={48} className="mb-4" />
                <p>Upload an image to see the AI analysis results</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
