import pandas as pd
import joblib
from sklearn.preprocessing import StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from ml.crop_recommendation.config import FEATURE_COLS

def build_preprocessing_pipeline():
    # Define scaling for numerical features
    num_transformer = Pipeline(steps=[
        ('scaler', StandardScaler())
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', num_transformer, FEATURE_COLS)
        ]
    )
    return preprocessor

def fit_and_save_preprocessor():
    # Load ONLY training data to fit
    train_df = pd.read_csv('data/processed/crop_recommendation/splits/train.csv')

    preprocessor = build_preprocessing_pipeline()
    preprocessor.fit(train_df[FEATURE_COLS])

    # Save the fitted preprocessor
    joblib.dump(preprocessor, 'ml/crop_recommendation/preprocessor.joblib')
    print("Preprocessor fitted on training data and saved.")

if __name__ == "__main__":
    fit_and_save_preprocessor()
