#!/usr/bin/env bash
# Quick-start script: bootstraps backend + frontend dev servers in two tmux/iterm-friendly tabs.
# Usage:  ./start.sh

set -e
cd "$(dirname "$0")"

# ---------- Backend ----------
echo "→ Setting up backend…"
cd backend
if [ ! -d "venv" ]; then
  python3 -m venv venv
fi
# shellcheck disable=SC1091
source venv/bin/activate
pip install -q -r requirements.txt
[ -f .env ] || cp .env.example .env

echo "→ Starting backend on :8000 (logs: backend/server.log)"
nohup uvicorn app.main:app --reload --port 8000 > server.log 2>&1 &
BACK_PID=$!
deactivate
cd ..

# ---------- Frontend ----------
echo "→ Setting up frontend…"
cd frontend
if [ ! -d "node_modules" ]; then
  npm install
fi
[ -f .env ] || cp .env.example .env

echo "→ Starting frontend on :5173"
echo "→ Backend PID: $BACK_PID"
echo
echo "Backend  : http://localhost:8000  (docs at /docs)"
echo "Frontend : http://localhost:5173"
echo "Stop with  Ctrl-C  (then: kill $BACK_PID)"
echo
npm run dev
