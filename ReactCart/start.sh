#!/bin/bash
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=========================================================="
echo "      ReactCart E-Commerce Application (FastAPI + React)  "
echo "=========================================================="
echo ""
echo "🚀 Backend:  http://localhost:8000 (API & Docs: /docs)"
echo "✨ Frontend: http://localhost:5173"
echo ""
echo "🔑 Demo Credentials:"
echo "   - Admin:    admin@reactcart.com / admin123"
echo "   - Customer: customer@reactcart.com / customer123"
echo ""
echo "💳 Stripe Test Mode:"
echo "   - Test Card: 4242 4242 4242 4242 (Exp: 12/28, CVC: 123)"
echo "=========================================================="

# Trap SIGINT to kill both child processes
trap 'kill 0' EXIT

# Start backend
cd "$ROOT_DIR/backend"
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Start frontend
cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

wait

