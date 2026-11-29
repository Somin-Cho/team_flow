#!/usr/bin/env bash
cd "$(dirname "$0")"
if [ ! -d .venv ]; then
  echo "[1/2] 처음 실행: 필요한 프로그램을 설치합니다..."
  python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
else
  . .venv/bin/activate
fi
echo "[2/2] 서버 실행 중: 브라우저에서 http://127.0.0.1:8000 을 여세요 (끄려면 Ctrl+C)"
python -m uvicorn server.main:app --port 8000
