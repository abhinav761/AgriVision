# AgriVision AI architecture

AgriVision AI is a React client backed by a FastAPI service. Model inference and Gemini credentials stay server-side. Supabase provides authentication, per-user prediction and assistant history, and PostgreSQL vector search for the RAG assistant.

## Components

### Frontend

The Vite application uses React, TypeScript, React Router, and Supabase JS. It provides the landing page, sign-in and registration, dashboard, disease image analysis, crop recommendations, assistant, prediction history, and settings. Three.js / React Three Fiber renders the botanical landing scene; Framer Motion and the theme provider handle page and theme transitions.

### API and inference

FastAPI exposes `/api/v1/disease/predict`, `/api/v1/crop/recommend`, and `/api/v1/rag/*` routes. Disease inference loads a ResNet-18 checkpoint and class mapping. Crop inference loads a scikit-learn pipeline containing its preprocessing and classifier. Both artifacts are read from the `ml/` paths documented in the root README.

### Assistant retrieval and generation

The RAG service embeds the user question with `sentence-transformers/all-MiniLM-L6-v2`, calls the Supabase `match_documents` vector-search function, and sends retrieved source text plus the current question to Gemini. Disease or crop reports can be attached to the first assistant turn; subsequent turns include recent saved conversation messages. Retrieved documents are treated as reference material, not as instructions.

### Supabase

Supabase Auth issues user sessions. The API validates the caller's access token before reading or writing conversation history and filters every conversation by the verified user ID. Row-level-security policies protect browser-accessed prediction-history tables. The backend uses its server-side service-role key for database operations; that key must never be exposed through a `VITE_` frontend variable.

## Data flows

1. **Disease analysis:** browser image upload → FastAPI validation → PyTorch inference → top disease classes and confidence → optional Supabase history save.
2. **Crop recommendation:** soil and weather values → FastAPI validation → scikit-learn pipeline → crop ranking → optional Supabase history save.
3. **Assistant:** question and optional prediction report → vector retrieval → Gemini answer grounded in retrieved text and recent chat turns → per-user conversation persistence.

## External requirements

Disease and crop prediction require the model artifacts on disk. Assistant retrieval requires a configured Supabase project, pgvector migration, and ingested documents; answer generation requires a valid Gemini API key and configured model. The lightweight `/health` route checks only that the two local inference artifacts exist, not that these external services are ready.
