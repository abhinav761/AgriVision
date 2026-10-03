# AgriVision AI

AI-powered agriculture assistance system for disease detection and crop recommendation.

## Local Development Setup

### Backend

From the repository root, create/install the backend environment once:

```bash
python3 -m venv backend/venv
backend/venv/bin/pip install -r backend/requirements.txt
```

Start the API from the repository root:

```bash
backend/venv/bin/uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

Health check: `http://localhost:8000/health`; API docs: `http://localhost:8000/docs`.

### Frontend
From the repository root:

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` in `frontend/.env` first. The browser key must be the Supabase publishable/anon key; never use a service-role or secret key in a `VITE_` variable.

### Supabase setup

Run [`supabase/migrations/20260929000100_user_history.sql`](supabase/migrations/20260929000100_user_history.sql) in the Supabase SQL Editor (or apply it with your Supabase CLI project link). In Supabase Auth URL Configuration, allow `http://localhost:5173` as the local site and redirect URL for email confirmation. Email confirmation behavior is controlled by the project's Auth settings.
