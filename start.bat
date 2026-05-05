@echo off
REM MERN Temp Mail Startup Script for Windows

echo ========================================
echo MERN Temporary Mail Application
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Checking Node.js installation... OK
echo.

REM Check if MongoDB is running
echo [2/4] Checking MongoDB connection...
node -e "const mongoose = require('mongoose'); mongoose.connect('mongodb://127.0.0.1:27017/temp-mail-mern').then(() => { console.log('MongoDB is running... OK'); process.exit(0); }).catch(() => { console.log('WARNING: MongoDB is not running. Please start MongoDB before running the backend.'); process.exit(0); });" 2>nul

echo.
echo [3/4] Starting Backend Server...
echo Backend will run on http://localhost:5000
echo.

REM Start backend in a new window
start cmd /k "cd /d %~dp0backend && npm install && npm run dev"

REM Wait for backend to start
timeout /t 3 /nobreak

echo.
echo [4/4] Starting Frontend Server...
echo Frontend will run on http://localhost:3000
echo.

REM Start frontend in another new window
start cmd /k "cd /d %~dp0frontend && npm install && npm start"

echo.
echo ========================================
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press Enter to close this window...
pause
