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

### 4. Agricultural assistant

**POST** `/rag/chat`

Send a question to the Gemini-backed RAG service. An authenticated request creates a saved conversation on the first turn; pass its returned `conversation_id` to continue it. The access token is sent as `Authorization: Bearer <supabase-access-token>`. Anonymous requests can receive a stateless answer but cannot create or continue saved conversations.

Optional `context` carries an ML report to ground the answer:

```json
{
  "message": "Explain this result and suggest what to check next.",
  "context": {
    "disease_prediction": {
      "plant": "Tomato",
      "disease": "Early blight",
      "confidence_percent": 91.2
    }
  }
}
```

The crop report uses `crop_recommendation` in place of `disease_prediction`. The `context` and initial question are saved with the authenticated conversation so later turns can refer to them.

List a user's saved chats with **GET** `/rag/conversations`; load turns with **GET** `/rag/conversations/{conversation_id}/messages`; delete a chat and its messages with **DELETE** `/rag/conversations/{conversation_id}`. These history endpoints require a valid Supabase access token and only return conversations owned by that user.

## Error Responses

| Code | Meaning | Description |
| :--- | :--- | :--- |
| 400 | Bad Request | Invalid input, unsupported image type, or file too large. |
| 422 | Unprocessable Entity | Validation error in JSON request. |
| 500 | Internal Server Error | Unexpected model, database, or application failure. |
| 503 | Service Unavailable | RAG retrieval/configuration unavailable. |
| 504 | Gateway Timeout | Gemini did not answer within the configured timeout. |

See the [root README](../README.md) for environment configuration, Supabase migrations, model requirements, and local startup commands.
