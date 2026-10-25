@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b
)
if not exist node_modules (
  echo Installing for the first time, please wait a few minutes...
  call npm install
)
echo.
echo Starting Cherry on Top. When you see "Local: http://localhost:5173" open that link in your browser.
echo To stop: press Ctrl + C in this window.
echo.
call npm run dev
pause
