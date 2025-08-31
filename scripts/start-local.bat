@echo off
echo ====================================================
echo       Jaagrut - Local Development Setup
echo     (No Cloud Services or Docker Required!)
echo ====================================================
echo.

echo [1/3] Checking environment...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
) else (
    echo Dependencies already installed
)

echo.
echo [2/3] Starting Convex local backend...
echo This will run Convex entirely on your machine.
echo.
start cmd /k "npx convex dev --once --local"

echo Waiting for Convex to initialize...
timeout /t 5 /nobreak >nul

echo.
echo [3/3] Starting Next.js development server...
start cmd /k "npm run dev"

echo.
echo ====================================================
echo          Setup Complete!
echo ====================================================
echo.
echo Your application is starting up...
echo.
echo Access points:
echo   - Application:     http://localhost:3000
echo   - Convex Dashboard: (check Convex terminal for URL)
echo.
echo Test users (password: password123):
echo   - admin@test.com    (Admin)
echo   - teacher@test.com  (Teacher)
echo   - student@test.com  (Student)
echo   - student2@test.com (Student)
echo.
echo Press any key to open the application in your browser...
pause >nul
start http://localhost:3000