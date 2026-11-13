@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install Node.js LTS first:
  echo         https://nodejs.org/
  pause
  exit /b 1
)

if not exist "dist\index.html" (
  echo [ERROR] dist\index.html missing. Package is incomplete.
  pause
  exit /b 1
)

set "PORT=8080"
if not "%~1"=="" set "PORT=%~1"

echo [INFO] Starting SCJY frontend on port %PORT% ...
echo [INFO] Open http://localhost:%PORT%/
echo.

start "" "http://localhost:%PORT%/"
node server.cjs %PORT%
