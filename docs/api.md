# AgriVision AI API Documentation

## Base URL
`http://localhost:8000/api/v1`

## Endpoints

### 1. Plant Disease Detection
**POST** `/disease/predict`

**Description**: Detects plant disease from an uploaded leaf image.

**Request**:
- Content-Type: `multipart/form-data`
- Body: `file` (JPEG, PNG, WebP image)

**Response (200 OK)**:
```json
{
  "prediction": {
    "class_name": "Tomato___Bacterial_spot",
    "plant": "Tomato",
    "disease": "Bacterial spot",
    "confidence": 0.985
  },
  "top_predictions": [
    {
      "class_name": "Tomato___Bacterial_spot",
      "plant": "Tomato",
      "disease": "Bacterial spot",
      "confidence": 0.985
    },
    {
      "class_name": "Tomato___Early_blight",
      "plant": "Tomato",
      "disease": "Early blight",
      "confidence": 0.012
    },
    {
      "class_name": "Tomato___healthy",
      "plant": "Tomato",
      "disease": "Healthy",
      "confidence": 0.003
    }
  ]
}
```

---

### 2. Crop Recommendation
**POST** `/crop/recommend`

**Description**: Recommends the best crop based on soil and environmental parameters.

**Request**:
- Content-Type: `application/json`
- Body:
```json
{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "temperature": 21.5,
  "humidity": 82,
  "ph": 6.5,
  "rainfall": 220
}
```

**Response (200 OK)**:
```json
{
  "recommended_crop": "rice",
  "confidence": 0.94,
  "top_recommendations": [
    { "crop": "rice", "confidence": 0.94 },
    { "crop": "maize", "confidence": 0.04 },
    { "crop": "jute", "confidence": 0.02 }
  ],
  "input_params": {
    "nitrogen": 90,
    "phosphorus": 42,
    "potassium": 43,
    "temperature": 21.5,
    "humidity": 82,
    "ph": 6.5,
    "rainfall": 220
  }
}
```

---

### 3. Health Check
**GET** `/health`

**Description**: Checks the status of the API and model availability.

**Response (200 OK)**:
```json
{
  "status": "ok",
  "models": {
    "crop_recommendation": true,
    "disease_detection": true
  }
}
```

## Error Responses

| Code | Meaning | Description |
| :--- | :--- | :--- |
| 400 | Bad Request | Invalid input, unsupported image type, or file too large. |
| 422 | Unprocessable Entity | Validation error in JSON request. |
| 500 | Internal Server Error | Model loading or inference failure. |

## Local Development
1. `cd backend`
2. `pip install -r requirements.txt`
3. `uvicorn app.main:app --reload`
