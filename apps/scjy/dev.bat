@echo off
chcp 65001 >nul
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "PORT=5173"
set "TITLE=scjy-frontend-dev"
set "URL=http://localhost:%PORT%/"
set "PIDFILE=%~dp0.dev-server.pid"

if /i "%~1"=="start" goto START
if /i "%~1"=="stop" goto STOP
if /i "%~1"=="restart" goto RESTART
if /i "%~1"=="status" goto STATUS
if /i "%~1"=="open" goto OPEN

:MENU
echo.
echo  ========================================
echo   Frontend Dev Helper
echo  ========================================
echo   Dir: %cd%
echo   Port: %PORT%
echo  ----------------------------------------
echo   [1] Start   npm run dev
echo   [2] Stop    kill by port
echo   [3] Restart
echo   [4] Status
echo   [5] Open browser
echo   [0] Exit
echo  ========================================
set "CHOICE="
set /p "CHOICE=Select: "
if "%CHOICE%"=="1" goto START
if "%CHOICE%"=="2" goto STOP
if "%CHOICE%"=="3" goto RESTART
if "%CHOICE%"=="4" goto STATUS
if "%CHOICE%"=="5" goto OPEN
if "%CHOICE%"=="0" goto END
echo Invalid option
goto MENU

:START
call :FIND_PID
if defined PID (
  echo [INFO] Already running. PID=!PID!  %URL%
  goto AFTER
)
where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm not found. Install Node.js and add to PATH.
  goto AFTER
)
if not exist "package.json" (
  echo [ERROR] package.json not found in: %cd%
  goto AFTER
)
if not exist "node_modules\" (
  echo [INFO] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed
    goto AFTER
  )
)
echo [INFO] Starting Dev window: npm run dev
start "%TITLE%" /D "%~dp0" cmd /k "title %TITLE% && npm run dev"
echo [INFO] Waiting for port %PORT% ...
set "READY="
for /l %%i in (1,1,20) do (
  if not defined READY (
    ping -n 2 127.0.0.1 >nul
    call :FIND_PID
    if defined PID set "READY=1"
  )
)
call :FIND_PID
if defined PID (
  >"%PIDFILE%" echo !PID!
  echo [OK] Started. PID=!PID!
  echo [OK] URL: %URL%
) else (
  echo [WARN] Window opened but port %PORT% not listening yet.
  echo        Check the Dev window logs.
)
goto AFTER

:STOP
call :FIND_PID
if not defined PID (
  if exist "%PIDFILE%" del /f /q "%PIDFILE%" >nul 2>&1
  echo [INFO] Not running. Nothing to stop.
  goto AFTER
)
echo [INFO] Stopping PID=!PID! on port %PORT%
for %%P in (!PID!) do (
  taskkill /F /T /PID %%P >nul 2>&1
)
ping -n 2 127.0.0.1 >nul
call :FIND_PID
if defined PID (
  echo [WARN] Still alive: !PID!. Force kill again...
  for %%P in (!PID!) do taskkill /F /T /PID %%P >nul 2>&1
  ping -n 2 127.0.0.1 >nul
)
call :FIND_PID
if defined PID (
  echo [ERROR] Failed to stop. Remaining PID=!PID!
) else (
  if exist "%PIDFILE%" del /f /q "%PIDFILE%" >nul 2>&1
  echo [OK] Stopped.
)
goto AFTER

:RESTART
echo [INFO] Restarting...
call :STOP_SILENT
ping -n 2 127.0.0.1 >nul
goto START

:STATUS
call :FIND_PID
if defined PID (
  echo [STATUS] Running  PID=!PID!  Port=%PORT%
  echo [STATUS] %URL%
) else (
  echo [STATUS] Not running
)
goto AFTER

:OPEN
start "" "%URL%"
goto AFTER

:AFTER
if "%~1"=="" (
  echo.
  pause
  goto MENU
)
goto END

:END
endlocal
exit /b 0

:FIND_PID
set "PID="
for /f "usebackq delims=" %%a in (`powershell -NoProfile -Command "try { (Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction Stop | Select-Object -ExpandProperty OwningProcess -Unique) -join ' ' } catch { '' }"`) do set "PID=%%a"
if defined PID if "!PID!"=="" set "PID="
if defined PID exit /b 0
for /f "tokens=*" %%a in ('netstat -ano 2^>nul ^| findstr ":%PORT%" ^| findstr /i "LISTENING"') do (
  for %%b in (%%a) do set "PID=%%b"
)
if "!PID!"=="0" set "PID="
exit /b 0

:STOP_SILENT
call :FIND_PID
if not defined PID (
  if exist "%PIDFILE%" del /f /q "%PIDFILE%" >nul 2>&1
  exit /b 0
)
for %%P in (!PID!) do taskkill /F /T /PID %%P >nul 2>&1
if exist "%PIDFILE%" del /f /q "%PIDFILE%" >nul 2>&1
exit /b 0