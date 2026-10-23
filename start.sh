#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

mkdir -p .logs

if [[ -x ".venv/bin/python" ]]; then
  PYTHON=".venv/bin/python"
elif [[ -x "backend/venv/bin/python" ]]; then
  PYTHON="backend/venv/bin/python"
else
  echo "Backend Python environment not found. Run from the repository root:"
  echo "  python3.12 -m venv .venv"
  echo "  .venv/bin/python -m pip install -r backend/requirements-dev.txt"
  exit 1
fi

if [[ ! -d "frontend/node_modules" ]]; then
  echo "Frontend dependencies not found. Run: cd frontend && npm ci"
  exit 1
fi

if nc -z 127.0.0.1 8000 >/dev/null 2>&1; then
  echo "Backend is already responding on port 8000."
  lsof -tiTCP:8000 -sTCP:LISTEN | head -n 1 > .logs/backend.pid || true
else
  nohup "$PYTHON" -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 \
    > .logs/backend.log 2>&1 < /dev/null &
  BACKEND_PID=$!
  echo "$BACKEND_PID" > .logs/backend.pid
  echo "Starting backend on http://localhost:8000 (logs: .logs/backend.log)"
fi

if nc -z 127.0.0.1 5173 >/dev/null 2>&1; then
  echo "Frontend is already responding on port 5173."
  lsof -tiTCP:5173 -sTCP:LISTEN | head -n 1 > .logs/frontend.pid || true
else
  nohup npm --prefix frontend run dev -- --host 0.0.0.0 \
    > .logs/frontend.log 2>&1 < /dev/null &
  FRONTEND_PID=$!
  echo "$FRONTEND_PID" > .logs/frontend.pid
  echo "Starting frontend on http://localhost:5173 (logs: .logs/frontend.log)"
fi

echo "AgriVision AI startup commands issued. Check the log files if either service does not come up."
echo "Stop both with: ./stop.sh"
