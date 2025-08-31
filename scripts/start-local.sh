#!/bin/bash

echo "===================================================="
echo "      Jaagrut - Local Development Setup"
echo "    (No Cloud Services or Docker Required!)"
echo "===================================================="
echo

echo "[1/3] Checking environment..."
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
else
    echo "Dependencies already installed"
fi

echo
echo "[2/3] Starting Convex local backend..."
echo "This will run Convex entirely on your machine."
echo

# Start Convex in background
npx convex dev --once --local &
CONVEX_PID=$!

echo "Waiting for Convex to initialize..."
sleep 5

echo
echo "[3/3] Starting Next.js development server..."
npm run dev &
NEXT_PID=$!

echo
echo "===================================================="
echo "         Setup Complete!"
echo "===================================================="
echo
echo "Your application is starting up..."
echo
echo "Access points:"
echo "  - Application:     http://localhost:3000"
echo "  - Convex Dashboard: (check Convex terminal for URL)"
echo
echo "Test users (password: password123):"
echo "  - admin@test.com    (Admin)"
echo "  - teacher@test.com  (Teacher)"
echo "  - student@test.com  (Student)"
echo "  - student2@test.com (Student)"
echo
echo "Press Ctrl+C to stop all services"
echo

# Wait for both processes
wait $CONVEX_PID $NEXT_PID