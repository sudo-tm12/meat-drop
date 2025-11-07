#!/bin/bash

echo "============================================"
echo "  MEAT DROP - Starting Application"
echo "============================================"
echo ""

echo "[1/4] Starting PostgreSQL..."
echo "Please ensure PostgreSQL is running on port 5432"
echo ""

echo "[2/4] Starting Backend API..."
cd backend
npm install
npm start &
BACKEND_PID=$!
cd ..
echo ""

sleep 5

echo "[3/4] Starting Frontend React App..."
cd frontend
npm install
npm start &
FRONTEND_PID=$!
cd ..
echo ""

echo "[4/4] Application starting..."
echo ""
echo "============================================"
echo "  MEAT DROP - Application URLs"
echo "============================================"
echo "Backend API:  http://localhost:3000"
echo "Frontend App: http://localhost:3001"
echo "Health Check: http://localhost:3000/health"
echo "API Products: http://localhost:3000/api/v1/products"
echo "============================================"
echo ""
echo "Press Ctrl+C to stop all services"

wait
