@echo off
title SOC War Room Backend (Port 8000)
cd /d "%~dp0"
set PYTHONPATH=.
echo ===================================================
echo Starting AI Cyber Security War Room Backend
echo API Docs: http://localhost:8000/docs
echo Health Check: http://localhost:8000/api/health
echo ===================================================
.\backend\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
pause
