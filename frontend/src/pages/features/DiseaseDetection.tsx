import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowRight, BrainCircuit, ImagePlus, Leaf, MessageCircle, ScanLine, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { apiErrorMessage } from '../../api/client';
import { diseaseService } from '../../services/diseaseService';
import { saveDiseasePrediction } from '../../services/historyService';
import type { DiseasePredictionResponse } from '../../types';

export default function DiseaseDetection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'completed' | 'error'>('idle');
  const [result, setResult] = useState<DiseasePredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const chooseFile = (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImage(null); setPreview(null); setResult(null);
      setError('Choose a JPEG, PNG, or WebP image.'); setStatus('error'); return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImage(null); setPreview(null); setResult(null);
      setError('The image must be 10 MB or smaller.'); setStatus('error'); return;
    }
    setImage(file); setPreview(URL.createObjectURL(file)); setResult(null); setError(null); setStatus('idle');
  };

  const runAnalysis = async () => {
    if (!image || status === 'analyzing') return;
    setStatus('analyzing'); setError(null);
    try {
      const formData = new FormData();
      formData.append('file', image);
      const prediction = await diseaseService.predict(formData);
      setResult(prediction); setStatus('completed');
      if (user) void saveDiseasePrediction(user.id, prediction).catch((persistenceError: unknown) => {
        console.error('Disease prediction succeeded but history persistence failed:', persistenceError);
      });
    } catch (cause) {
      setError(apiErrorMessage(cause, 'Analysis failed. Check the image and try again.'));
      setStatus('error');
    }
  };

  const confidence = result ? Math.round(result.prediction.confidence * 1000) / 10 : 0;

  const askAssistantAboutResult = () => {
    if (!result) return;
    navigate('/assistant', {
      state: {
        initialMessage: 'Please explain this plant disease analysis, how reliable it is, and what I should check or do next.',
        context: {
          disease_prediction: {
            ...result.prediction,
            confidence_percent: confidence,
            alternatives: result.top_predictions,
            image_name: image?.name ?? null,
          },
        },
      },
    });
  };

  return (
    <div className="page-content disease-page">
      <header className="page-header"><p className="eyebrow">Plant diagnostics · Image analysis</p><h1 className="display-type">Read the leaf.</h1><p>Upload a clear plant image to see the disease classifier’s prediction and its closest alternatives.</p></header>
      <div className="disease-layout">
        <section className="disease-input-column" aria-label="Leaf image input">
          <div className={`upload-frame ${preview ? 'has-preview' : ''}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); chooseFile(event.dataTransfer.files[0]); }}>
            {preview ? <>
              <img src={preview} alt={`Selected leaf image: ${image?.name ?? ''}`} className="upload-preview" />
              {status === 'analyzing' && <div className="scan-overlay" role="status"><ScanLine size={26} /><strong>Running image analysis</strong><span>The first model request can take longer while it loads.</span></div>}
              <button type="button" className="replace-image" onClick={() => document.getElementById('leaf-image')?.click()} aria-label="Choose a different image"><Upload size={15} /> Replace image</button>
            </> : <label htmlFor="leaf-image" className="upload-prompt">
              <span className="upload-icon"><ImagePlus size={22} /></span><strong>Choose a leaf image</strong><span>Drop a photo here or browse your files</span><small>JPEG, PNG, or WebP · Up to 10 MB</small>
            </label>}
            <input id="leaf-image" type="file" accept="image/jpeg,image/png,image/webp" className="visually-hidden" onChange={(event) => { chooseFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
          </div>
          {error && <p role="alert" className="form-error"><AlertCircle size={16} />{error}</p>}
          {status === 'completed' && <div className="source-file"><Leaf size={15} /><span>{image?.name}</span><button type="button" aria-label="Remove image" onClick={() => { setImage(null); setPreview(null); setResult(null); setStatus('idle'); }}><X size={15} /></button></div>}
          <button type="button" className="button-primary analyze-button" onClick={() => void runAnalysis()} disabled={!image || status === 'analyzing'}>{status === 'analyzing' ? <><BrainCircuit size={17} className="spin" /> Analyzing image…</> : <>Analyze plant health <ArrowRight size={16} /></>}</button>
          <p className="privacy-note">Use a well-lit, in-focus image of one leaf for a more useful classification.</p>
        </section>

        <section className="result-panel" aria-live="polite" aria-busy={status === 'analyzing'}>
          <div className="result-panel-heading"><span className="result-marker"><ScanLine size={16} /></span><div><p className="eyebrow">Analysis report</p><h2>{status === 'completed' ? 'Model output' : 'Your result will appear here'}</h2></div></div>
          <AnimatePresence mode="wait">
            {status === 'completed' && result ? <motion.div key="result" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .28 }} className="prediction-result">
              <p className="result-kind">Predicted class</p><h3 className="display-type">{result.prediction.disease}</h3><p className="result-plant">{result.prediction.plant}</p>
              <div className="confidence-row"><div><span>Model confidence</span><strong>{confidence.toFixed(1)}%</strong></div><progress max="100" value={confidence} aria-label={`Model confidence ${confidence.toFixed(1)} percent`} /></div>
              <p className="classification-note">Classification: <strong>{result.prediction.class_name}</strong></p>
              <div className="alternatives"><h4>Other high-scoring classes</h4>{result.top_predictions.filter((candidate) => candidate.class_name !== result.prediction.class_name).map((candidate) => <div className="alternative-row" key={candidate.class_name}><span><strong>{candidate.disease}</strong><small>{candidate.plant}</small></span><span className="font-data">{(candidate.confidence * 100).toFixed(1)}%</span></div>)}</div>
              <div className="result-actions"><button className="button-primary" type="button" onClick={askAssistantAboutResult}><MessageCircle size={16} /> Ask the assistant about this report</button><button className="button-secondary result-reset" type="button" onClick={() => { setImage(null); setPreview(null); setResult(null); setStatus('idle'); }}>Analyze another leaf</button></div>
            </motion.div> : status === 'analyzing' ? <div key="loading" className="result-empty"><span className="loading-emblem"><BrainCircuit size={20} /></span><strong>Examining image features</strong><p>Waiting for the classifier to return a result.</p></div> : status === 'error' ? <div key="error" className="result-empty"><AlertCircle size={20} /><strong>Analysis could not be completed</strong><p>Review the message beside the image and retry when the service is available.</p></div> : <div key="empty" className="result-empty"><Leaf size={21} /><strong>No image analyzed yet</strong><p>Choose a clear photo of a plant leaf to request a classification.</p></div>}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
