@echo off
chcp 65001 >nul
cd /d %~dp0
if not exist .venv (
  echo [1/2] 처음 실행: 필요한 프로그램을 설치합니다...
  python -m venv .venv
  call .venv\Scripts\activate
  pip install -r requirements.txt
) else (
  call .venv\Scripts\activate
)
echo [2/2] 서버 실행 중: 브라우저에서 http://127.0.0.1:8000 을 여세요 (끄려면 Ctrl+C)
python -m uvicorn server.main:app --port 8000
