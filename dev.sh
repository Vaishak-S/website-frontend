#!/usr/bin/env bash
# Development mode with live reload: edits show up automatically.
#   ./dev.sh          -> http://localhost:5173
#   ./dev.sh --lan    -> also on phones on the same Wi-Fi
# Frontend (Vite) hot-reloads instantly; backend (uvicorn --reload) restarts when Python files change.
set -euo pipefail
cd "$(dirname "$0")"

LAN=0; [ "${1:-}" = "--lan" ] && LAN=1
PY="${PYTHON:-python3}"

# one-time setup (fast no-op afterwards)
if [ ! -x backend/.venv/bin/python ]; then "$PY" -m venv backend/.venv; fi
backend/.venv/bin/python -m pip install -q -r backend/requirements.txt
if [ ! -d frontend/node_modules ]; then (cd frontend && npm install); fi

(cd backend && exec .venv/bin/python -m uvicorn app.main:app --reload --port 8000) &
BACKEND_PID=$!

# stop the backend too when the dev server exits (Ctrl+C, terminal closed, etc.)
cleanup() { kill "$BACKEND_PID" 2>/dev/null || true; wait "$BACKEND_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM

echo ""
echo "  Dev server: http://localhost:5173   (edits reload automatically, Ctrl+C to stop)"
if [ "$LAN" = 1 ]; then
  LAN_IP="$( (ipconfig getifaddr en0 || ipconfig getifaddr en1 || hostname -I 2>/dev/null | awk '{print $1}') 2>/dev/null | head -n1 )"
  echo "  On your phone (same Wi-Fi): http://${LAN_IP:-<laptop-wifi-ip>}:5173"
fi
echo ""
[ "$(uname)" = "Darwin" ] && ( sleep 3 && open "http://localhost:5173" ) &

cd frontend
if [ "$LAN" = 1 ]; then npx vite --host; else npx vite; fi
