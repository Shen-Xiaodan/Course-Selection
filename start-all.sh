#!/bin/bash

# One-click startup script for frontend and backend

echo "=========================================="
echo "Course Selection System - Startup Script"
echo "=========================================="
echo ""

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Start backend
echo "1. Starting backend service..."
cd "$SCRIPT_DIR/backend"

# Check if already compiled
if [ ! -f "java_backend.class" ]; then
    echo "   Compiling Java code..."
    javac -cp mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar java_backend.java
    if [ $? -ne 0 ]; then
        echo "✗ Compilation failed"
        exit 1
    fi
    echo "   ✓ Compilation successful"
fi

echo "   Starting Java server..."
java -cp ".:mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend &
BACKEND_PID=$!
echo "✓ Backend service started (PID: $BACKEND_PID)"

# Wait for backend to start
sleep 2

# Start frontend
echo ""
echo "2. Starting frontend service..."
cd "$SCRIPT_DIR/frontend"

# Check dependencies
if [ ! -d "node_modules" ]; then
    echo "   Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "✗ Dependency installation failed"
        kill $BACKEND_PID
        exit 1
    fi
fi

echo "   Starting Vite development server..."
npm run dev &
FRONTEND_PID=$!
echo "✓ Frontend service started (PID: $FRONTEND_PID)"

echo ""
echo "=========================================="
echo "✓ All services started!"
echo "=========================================="
echo ""
echo "Backend service: http://localhost:8080"
echo "Frontend application: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; echo 'All services stopped'; exit 0" SIGINT

wait

