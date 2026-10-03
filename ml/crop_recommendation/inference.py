import joblib
import pandas as pd
import numpy as np
from ml.crop_recommendation.config import FEATURE_COLS

# Global model variable for singleton loading
_PIPELINE = None

def load_pipeline(model_path='ml/crop_recommendation/models/crop_recommendation_model.joblib'):
    """
    Loads the crop recommendation pipeline into memory.
    """
    global _PIPELINE
    if _PIPELINE is None:
        try:
            _PIPELINE = joblib.load(model_path)
        except FileNotFoundError:
            raise FileNotFoundError(f"Model pipeline artifact not found at {model_path}")
    return _PIPELINE

def predict_crop_df(df):
    """
    Predicts the crop based on a DataFrame.
    """
    pipeline = load_pipeline()
    prediction = pipeline.predict(df)

    # Try to get probabilities if available (Random Forest usually does)
    probs = None
    if hasattr(pipeline, "predict_proba"):
        probs = pipeline.predict_proba(df)[0]

    return prediction[0], probs

def predict_crop(N, P, K, temperature, humidity, ph, rainfall):
    """
    Predicts the crop based on soil and environmental parameters.
    Returns the predicted crop label.
    """
    # 1. Input Validation
    inputs = {
        'N': N, 'P': P, 'K': K,
        'temperature': temperature, 'humidity': humidity,
        'ph': ph, 'rainfall': rainfall
    }

    for key, value in inputs.items():
        if not isinstance(value, (int, float, np.number)):
            raise TypeError(f"Input {key} must be numeric. Received: {type(value)}")
        if np.isnan(value) or np.isinf(value):
            raise ValueError(f"Input {key} cannot be NaN or Infinite.")

    # 2. Prepare data for pipeline
    df = pd.DataFrame([inputs])[FEATURE_COLS]

    # 3. Predict
    prediction, _ = predict_crop_df(df)
    return prediction

if __name__ == "__main__":
    print("Inference module initialized.")
