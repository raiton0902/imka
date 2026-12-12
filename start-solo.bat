@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js was not found on PATH.
  echo Install Node 18 or newer from https://nodejs.org, then run this file again.
  echo.
  pause
  exit /b 1
)
title Smart Mirror - solo mode (two tabs, one laptop)
node solo.js
echo.
echo Server stopped. Press any key to close.
pause >nul
