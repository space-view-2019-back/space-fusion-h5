@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
set "PORT=8080"
if not "%~1"=="" set "PORT=%~1"

echo [INFO] Stopping process on port %PORT% ...
set "PID="
for /f "usebackq delims=" %%a in (`powershell -NoProfile -Command "try { (Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction Stop | Select-Object -ExpandProperty OwningProcess -Unique) -join ' ' } catch { '' }"`) do set "PID=%%a"

if not defined PID (
  echo [INFO] No listener on port %PORT%.
  goto END
)

for %%P in (!PID!) do taskkill /F /T /PID %%P >nul 2>&1
echo [OK] Stopped.
:END
pause
