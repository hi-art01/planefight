@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo Node.js is required to start Plane Game.
    pause
    exit /b 1
)

start "Plane Game server" /min cmd /c "node .claude\serve.js 8765"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8765"
