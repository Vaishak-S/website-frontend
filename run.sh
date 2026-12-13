#!/usr/bin/env bash
# Build the frontend and serve the whole app from FastAPI on port 8000.
#   ./run.sh         -> only this laptop:            http://localhost:8000
#   ./run.sh --lan   -> also phones on the same Wi-Fi: http://<laptop-wifi-ip>:8000
set -euo pipefail
cd "$(dirname "$0")"

HOST="127.0.0.1"
if [ "${1:-}" = "--lan" ]; then HOST="0.0.0.0"; fi

PY="${PYTHON:-python3}"
if ! "$PY" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' 2>/dev/null; then
  echo "Python 3.9+ is required (found: $("$PY" --version 2>&1)). Install one from python.org or 'brew install python'." >&2
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js (npm) is required. Install it from nodejs.org or 'brew install node'." >&2
  exit 1
fi

# backend: create/repair the virtualenv and install deps (fast no-op when already satisfied)
if [ ! -x backend/.venv/bin/python ]; then
  "$PY" -m venv backend/.venv
fi
backend/.venv/bin/python -m pip install -q --upgrade pip
backend/.venv/bin/python -m pip install -q -r backend/requirements.txt

# frontend
if [ ! -d frontend/node_modules ]; then
  (cd frontend && npm install)
fi
(cd frontend && npm run build)

cd backend
echo ""
echo "  TRIUMPH running at http://localhost:8000   (Ctrl+C to stop)"
if [ "$HOST" = "0.0.0.0" ]; then
  LAN_IP="$( (ipconfig getifaddr en0 || ipconfig getifaddr en1 || hostname -I 2>/dev/null | awk '{print $1}') 2>/dev/null | head -n1 )"
  if [ -n "$LAN_IP" ]; then
    echo "  On your phone (same Wi-Fi):  http://$LAN_IP:8000"
  else
    echo "  On your phone (same Wi-Fi):  http://<this laptop's Wi-Fi IP>:8000"
  fi
  echo "  Note: anyone on this Wi-Fi network can open it while it runs."
fi
echo ""
[ "$(uname)" = "Darwin" ] && ( sleep 2 && open "http://localhost:8000" ) &
exec .venv/bin/python -m uvicorn app.main:app --host "$HOST" --port 8000
