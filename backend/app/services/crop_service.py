from backend.app.schemas.crop import CropRecommendationRequest, CropRecommendationResponse, CropPrediction

class CropService:
    def recommend_crop(self, data: CropRecommendationRequest) -> CropRecommendationResponse:
        import numpy as np
        import pandas as pd
        from ml.crop_recommendation.inference import predict_crop_df, load_pipeline

        # Convert Pydantic model to DataFrame
        df = pd.DataFrame([data.dict()])

        # Rename columns to match ML pipeline features
        rename_map = {
            'nitrogen': 'N',
            'phosphorus': 'P',
            'potassium': 'K',
            'temperature': 'temperature',
            'humidity': 'humidity',
            'ph': 'ph',
            'rainfall': 'rainfall'
        }
        df = df.rename(columns=rename_map)

        # Predict
        prediction, probs = predict_crop_df(df)

        # Calculate top recommendations
        top_recs = []
        if probs is not None:
            # Get the classes associated with the pipeline
            pipeline = load_pipeline()
            # The classifier is the second step in the pipeline
            classifier = pipeline.named_steps['classifier']
            classes = classifier.classes_

            # Sort probabilities
            sorted_indices = np.argsort(probs)[::-1]
            for idx in sorted_indices:
                top_recs.append(CropPrediction(
                    crop=classes[idx],
                    confidence=float(probs[idx])
                ))

        confidence = top_recs[0].confidence if top_recs else None

        return CropRecommendationResponse(
            recommended_crop=prediction,
            confidence=confidence,
            top_recommendations=top_recs,
            input_params=data
        )
