@echo off
title Push AI Cyber Security War Room to GitHub
cd /d "%~dp0"
echo ================================================================
echo Pushing code to https://github.com/ershivamkumar/ai-cyber-security-war-room.git ...
echo ================================================================
git push -u origin main
echo.
if %errorlevel% equ 0 (
    echo [SUCCESS] Code successfully pushed to your GitHub repository!
) else (
    echo [NOTICE] If prompted by GitHub, sign in via your browser.
)
pause
