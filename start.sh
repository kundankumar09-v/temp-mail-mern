#!/bin/bash
# MERN Temp Mail Startup Script for Linux/macOS

echo "========================================"
echo "MERN Temporary Mail Application"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "[1/2] Starting Backend Server..."
echo "Backend will run on http://localhost:5000"
echo ""

# Start backend in background
cd backend
npm install &> /dev/null
npm run dev &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

echo "[2/2] Starting Frontend Server..."
echo "Frontend will run on http://localhost:3000"
echo ""

# Start frontend in background
cd frontend
npm install &> /dev/null
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================"
echo "Both servers are starting..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo "========================================"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for both processes
wait $BACKEND_PID
wait $FRONTEND_PID
