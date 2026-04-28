@echo off
REM Quick-start script for Windows.
REM Usage:  start.bat

cd /d "%~dp0"

echo Setting up backend...
cd backend
if not exist venv (
  python -m venv venv
)
call venv\Scripts\activate.bat
pip install -q -r requirements.txt
if not exist .env copy .env.example .env

echo.
echo Starting backend on :8000 in new window...
start "ZeroVault Backend" cmd /k "call venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000"

cd ..
echo.
echo Setting up frontend...
cd frontend
if not exist node_modules (
  call npm install
)
if not exist .env copy .env.example .env

echo.
echo Backend  : http://localhost:8000  (docs at /docs)
echo Frontend : http://localhost:5173
echo.
call npm run dev
