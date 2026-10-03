from backend.app.schemas.disease import DiseasePredictionResponse, DiseasePrediction

class DiseaseService:
    def _parse_class_name(self, class_name: str):
        """
        Parses 'Plant___Disease' format.
        Example: 'Tomato___Bacterial_spot' -> plant='Tomato', disease='Bacterial spot'
        """
        if "___" in class_name:
            parts = class_name.split("___")
            plant = parts[0]
            disease = parts[1].replace("_", " ")
            return plant, disease

        if "___healthy" in class_name:
            plant = class_name.replace("___healthy", "")
            return plant, "Healthy"

        return "Unknown", class_name.replace("_", " ")

    def predict_disease(self, image_bytes: bytes) -> DiseasePredictionResponse:
        import io
        from PIL import Image
        from ml.disease_detection.inference import predict_disease_image

        # Load image from bytes
        image = Image.open(io.BytesIO(image_bytes))

        # Inference
        class_name, class_id, confidence, top_k = predict_disease_image(image)

        # Parse main prediction
        plant, disease = self._parse_class_name(class_name)
        main_pred = DiseasePrediction(
            class_name=class_name,
            plant=plant,
            disease=disease,
            confidence=confidence
        )

        # Parse top-k
        top_predictions = []
        for item in top_k:
            p, d = self._parse_class_name(item['class'])
            top_predictions.append(DiseasePrediction(
                class_name=item['class'],
                plant=p,
                disease=d,
                confidence=item['confidence']
            ))

        return DiseasePredictionResponse(
            prediction=main_pred,
            top_predictions=top_predictions
        )
