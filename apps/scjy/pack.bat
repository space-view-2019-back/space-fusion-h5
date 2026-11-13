@echo off
chcp 65001 >nul
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "PKG_NAME=scjy-frontend-deploy"
set "OUT_DIR=%~dp0release\%PKG_NAME%"
set "ZIP_FILE=%~dp0release\%PKG_NAME%.zip"
set "DEPLOY_DIR=%~dp0deploy"

echo.
echo  ========================================
echo   SCJY Frontend Pack
echo  ========================================
echo   Project : %cd%
echo   Output  : %OUT_DIR%
echo   Zip     : %ZIP_FILE%
echo  ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install Node.js LTS and retry.
  goto FAIL
)
where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm not found. Install Node.js LTS and retry.
  goto FAIL
)

if not exist "package.json" (
  echo [ERROR] package.json missing. Run this script in frontend root.
  goto FAIL
)

if not exist "%DEPLOY_DIR%\server.cjs" (
  echo [ERROR] deploy\server.cjs missing.
  goto FAIL
)

if not exist "node_modules\" (
  echo [INFO] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    goto FAIL
  )
)

echo [INFO] Building production assets: npm run build
call npm run build
if errorlevel 1 (
  echo [ERROR] npm run build failed.
  goto FAIL
)

if not exist "dist\index.html" (
  echo [ERROR] dist\index.html not found after build.
  goto FAIL
)

echo [INFO] Assembling deploy package...
if exist "%OUT_DIR%" rd /s /q "%OUT_DIR%"
mkdir "%OUT_DIR%" 2>nul
mkdir "%OUT_DIR%\dist" 2>nul

robocopy "dist" "%OUT_DIR%\dist" /E /NFL /NDL /NJH /NJS /nc /ns /np >nul
if errorlevel 8 (
  echo [ERROR] Copy dist failed.
  goto FAIL
)

copy /Y "%DEPLOY_DIR%\server.cjs" "%OUT_DIR%\server.cjs" >nul
copy /Y "%DEPLOY_DIR%\package.json" "%OUT_DIR%\package.json" >nul
copy /Y "%DEPLOY_DIR%\start.bat" "%OUT_DIR%\start.bat" >nul
copy /Y "%DEPLOY_DIR%\stop.bat" "%OUT_DIR%\stop.bat" >nul
copy /Y "%DEPLOY_DIR%\使用说明.txt" "%OUT_DIR%\使用说明.txt" >nul
copy /Y "%DEPLOY_DIR%\start.bat" "%OUT_DIR%\启动.bat" >nul
copy /Y "%DEPLOY_DIR%\stop.bat" "%OUT_DIR%\停止.bat" >nul

echo [INFO] Creating zip...
if exist "%ZIP_FILE%" del /f /q "%ZIP_FILE%" >nul 2>&1
powershell -NoProfile -Command "Compress-Archive -Path '%OUT_DIR%' -DestinationPath '%ZIP_FILE%' -Force"
if errorlevel 1 (
  echo [ERROR] Zip failed.
  goto FAIL
)

echo.
echo  ========================================
echo   [OK] Pack complete
echo  ----------------------------------------
echo   Folder : %OUT_DIR%
echo   Zip    : %ZIP_FILE%
echo  ----------------------------------------
echo   Target PC: unzip, then double-click 启动.bat
echo   Need Node.js only, no npm install.
echo  ========================================
echo.

explorer "%~dp0release"
echo.
pause
exit /b 0

:FAIL
echo.
echo [FAIL] Pack aborted.
echo.
pause
exit /b 1