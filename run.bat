@echo off
cd /d "%~dp0"

echo Starting FastAPI Backend...
start "FastAPI Backend" cmd /k "env\Scripts\python.exe -m uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000 > backend_log.txt 2>&1"

echo Starting React Frontend...
start "React Frontend" cmd /k "cd frontend\my-project && npm install && npm run dev"

echo Project is running! Both servers have been opened in new windows.
