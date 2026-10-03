import pandas as pd
import numpy as np
import pytest
from ml.crop_recommendation.inference import predict_crop

def test_dataset_loading():
    df = pd.read_csv('data/processed/crop_recommendation/splits/train.csv')
    assert not df.empty
    assert 'label' in df.columns

def test_inference_output():
    # Basic valid input
    res = predict_crop(90, 42, 43, 20.8, 82.0, 6.5, 202.9)
    assert isinstance(res, str)

def test_inference_invalid_input():
    with pytest.raises(TypeError):
        predict_crop("high", 42, 43, 20.8, 82.0, 6.5, 202.9)
    with pytest.raises(ValueError):
        predict_crop(np.nan, 42, 43, 20.8, 82.0, 6.5, 202.9)

if __name__ == "__main__":
    # Simple manual test runner
    try:
        test_dataset_loading()
        test_inference_output()
        test_inference_invalid_input()
        print("All basic tests passed!")
    except Exception as e:
        print(f"Test failed: {e}")
