@echo off
title SOC War Room Frontend (Port 3000)
cd /d "%~dp0"
echo ===================================================
echo Starting AI Cyber Security War Room Frontend
echo Dashboard: http://localhost:3000
echo ===================================================
npm.cmd run dev -- -p 3000
pause
