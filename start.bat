@echo off
setlocal
cd /d "%~dp0"

echo FitDiary - first launch and start

echo.
node -v >nul 2>&1
if errorlevel 1 (
  echo Node.js is not installed. Install Node.js 20 LTS or newer, then run start.bat again.
  pause
  exit /b 1
)

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env from the example file.
)

if not exist "backend\node_modules" (
  echo Installing backend dependencies...
  pushd backend
  call npm install
  if errorlevel 1 (popd & echo Backend dependency installation failed. & pause & exit /b 1)
  popd
)

if not exist "node_modules" (
  echo Installing frontend dependencies...
  call npm install
  if errorlevel 1 (echo Frontend dependency installation failed. & pause & exit /b 1)
)

start "FitDiary Backend" /D "%~dp0backend" cmd /k npm start
start "FitDiary Frontend" /D "%~dp0" cmd /k npm start

echo.
echo Backend: http://localhost:3000/api/health
echo Website: http://localhost:4200
echo Keep both terminal windows open while using FitDiary.
echo Close the terminal windows or press Ctrl+C in each one to stop the app.
pause
