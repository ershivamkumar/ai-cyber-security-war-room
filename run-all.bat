@echo off
title AI Cyber Security War Room - One-Click Launcher
cd /d "%~dp0"
echo ================================================================
echo        AI CYBER SECURITY WAR ROOM - ONE CLICK LAUNCHER
echo ================================================================
echo.
echo [1/2] Starting Backend API on http://localhost:8000 ...
start "SOC Backend API" cmd /k "cd /d "%~dp0" && set PYTHONPATH=. && .\backend\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/2] Starting Frontend UI on http://localhost:3000 ...
start "SOC Frontend UI" cmd /k "cd /d "%~dp0" && npm.cmd run dev -- -p 3000"

echo.
echo ================================================================
echo System is launching!
echo  - Frontend Dashboard: http://localhost:3000
echo  - Backend API Docs:   http://localhost:8000/docs
echo  - Health Status:      http://localhost:8000/api/health
echo ================================================================
echo Keep this window open or close it when ready.
echo.
pause
