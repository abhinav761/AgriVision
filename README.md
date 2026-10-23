# AgriVision AI

AgriVision AI is an agricultural decision-support project with plant disease image classification, soil-based crop recommendations, and a Gemini-powered assistant grounded in Supabase vector search. Signed-in users can save prediction history and continue assistant conversations. Model outputs are guidance and should be checked against local agronomic expertise.

## Features

- Classifies plant leaf images into 38 PlantVillage classes and returns the top predictions with confidence scores.
- Recommends crops from nitrogen, phosphorus, potassium, temperature, humidity, pH, and rainfall values.
- Answers agricultural questions with Gemini and optional source documents retrieved from Supabase pgvector.
- Sends disease and crop reports to the assistant as context for follow-up questions.
- Uses Supabase Auth for accounts, prediction history, and per-user assistant conversations.
- Includes a 3D botanical landing scene, scroll-linked transitions, and a light/dark theme.

## Stack

- Frontend: React, TypeScript, Vite, Three.js / React Three Fiber, Framer Motion, Supabase JS.
- API: FastAPI, Pydantic, Supabase Python client, Google Gen AI SDK.
- ML: PyTorch ResNet-18 for disease classification; scikit-learn pipeline for crop recommendation.
- Retrieval: sentence-transformers embeddings and Supabase PostgreSQL with pgvector.

## Repository layout

```text
backend/                 FastAPI routes, services, RAG pipeline, tests
docs/                    API, model, dataset, and architecture notes
frontend/                React application and npm lockfile
ml/                      Training, evaluation, inference, model artifacts
scripts/                 Document ingestion utilities
supabase/migrations/     Database schema and pgvector migrations
```

Raw and processed datasets under `data/` are local inputs and are excluded from Git. Model training and dataset details are in [docs/datasets.md](docs/datasets.md) and the model reports under `docs/`.

## Prerequisites

- Python 3.12 recommended (Python 3.11 or newer) with a PyTorch wheel available for your platform.
- Node.js 22.12 or newer and npm.
- A Supabase project for authentication, history, conversations, and RAG retrieval.
- A Gemini API key for assistant responses.

The disease checkpoint and crop pipeline are included at the paths used by inference. The disease checkpoint is about 43 MiB; GitHub warns for files above 50 MiB and blocks files above 100 MiB, so the current artifact is suitable for regular Git without Git LFS. Raw datasets, duplicate checkpoints, and generated Python environments are not included.

## Local setup

### 1. Configure Supabase

Apply the migrations in timestamp order using the Supabase SQL Editor or Supabase CLI:

1. [`20260929000100_user_history.sql`](supabase/migrations/20260929000100_user_history.sql) creates prediction history tables and policies.
2. [`20260929224447_setup_rag_vector.sql`](supabase/migrations/20260929224447_setup_rag_vector.sql) enables pgvector and creates the document search schema and function.
3. [`20260930000100_conversation_history.sql`](supabase/migrations/20260930000100_conversation_history.sql) creates saved assistant conversations and messages.

In Supabase Auth URL Configuration, add `http://localhost:5173` as the local site and email confirmation redirect URL. Configure Google OAuth in Supabase only if you want to use Google sign-in.

### 2. Configure environment files

Copy the safe templates:

```bash
cp backend/.env.example backend/.env
cp .env.example frontend/.env
```

Set `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`. The backend reads the project root URL (for example, `https://your-project.supabase.co`), not a `/rest/v1` URL. Keep the service-role key and Gemini key on the server.

Set `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` in `frontend/.env`. Only the Supabase publishable/anon key belongs in a `VITE_` variable; browser variables are visible to users.

### 3. Install dependencies

From the repository root:

```bash
python3.12 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r backend/requirements-dev.txt
cd frontend
npm ci
```

The Python requirements pin the API, ML inference/training, and RAG dependencies; the development file also installs pytest. PyTorch and torchvision versions are paired in the manifest, and pip chooses wheels for the current platform. For a CUDA-specific setup, install the matching official PyTorch wheel using the [PyTorch install selector](https://pytorch.org/get-started/locally/) before installing the remaining requirements.

### 4. Start the application

From the repository root, `./start.sh` starts the API and Vite development server in the background. Open `http://localhost:5173`. Use `./stop.sh` to stop those processes. The scripts keep local logs and PID files under `.logs/`.

You can also start each service separately:

```bash
.venv/bin/python -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
cd frontend
npm run dev
```

The API health endpoint is `http://localhost:8000/health`; interactive API documentation is at `http://localhost:8000/docs`.

## Datasets and training

Training datasets are deliberately not included in Git. Place PlantVillage color images in `data/raw/plant_disease/color/<Plant___Disease>/` class folders. Place the crop CSV at `data/raw/crop_recommendation/Crop_recommendation.csv`. From the repository root, create the split manifests with:

```bash
.venv/bin/python -m ml.disease_detection.split
.venv/bin/python -m ml.crop_recommendation.split
```

See [docs/datasets.md](docs/datasets.md) for dataset sources and limitations, and the disease/crop split strategy documents for expected files. Training and evaluation scripts are in `ml/disease_detection/` and `ml/crop_recommendation/`.

The inference artifacts are:

- `ml/disease_detection/checkpoints/best_model.pth` and `ml/disease_detection/results/class_mapping.json`.
- `ml/crop_recommendation/models/crop_recommendation_model.joblib`.

The duplicate `last_model.pth` checkpoint is not needed for inference and is not tracked. The `/health` endpoint reports whether both inference model files are available.

## RAG documents

Add reviewed agricultural `.txt` sources under `data/knowledge_base/`. The loader uses `GEMINI_MODEL` only for generation; embeddings are produced locally with `EMBEDDING_MODEL` and stored in the Supabase `documents` table. Ingest or refresh the sources from the repository root:

```bash
.venv/bin/python -m backend.app.rag.loader
```

The example generation model is `gemini-3.5-flash-lite`, a stable model listed in Google's current Gemini API documentation. An existing `backend/.env` can override the example; the compatibility layer maps the retired `gemini-1.5-flash` setting to Flash-Lite and logs a warning until you update that local variable. The Gemini key remains in backend configuration. Chat history stores the report context and recent conversation messages; source document contents are returned with answers by the RAG API.

## Checks

Frontend production build and lint:

```bash
cd frontend
npm run build
npm run lint
```

Backend unit tests and import/health checks (run from the repository root):

```bash
.venv/bin/python -m unittest discover -s backend/tests -v
.venv/bin/python -c "from fastapi.testclient import TestClient; from backend.app.main import app; print(TestClient(app).get('/health').json())"
```

The health endpoint checks local model-file presence. A successful health response does not verify Supabase, Gemini, or a live prediction request. Those require configured external services and the installed ML dependencies.

## Documentation

- [API endpoints](docs/api.md)
- [System architecture](docs/architecture.md)
- [Authentication setup](docs/authentication.md)
- [Dataset sources and limitations](docs/datasets.md)
- [Disease model results](docs/plant_disease_results.md)
- [Crop model baseline](docs/crop_model_baseline.md)

No deployment target or hosted environment is configured in this repository; the steps above document local development only.
