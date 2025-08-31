@echo off
echo 🚀 Setting up Jaagrut Local Development Environment
echo ==================================================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    echo    Visit: https://docs.docker.com/desktop/windows/install/
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    docker compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Docker Compose is not installed. Please install Docker Compose first.
        echo    Visit: https://docs.docker.com/compose/install/
        exit /b 1
    )
)

echo ✅ Docker and Docker Compose are installed

REM Create necessary directories
echo 📁 Creating data directories...
if not exist "data\convex" mkdir data\convex
if not exist "data\storage" mkdir data\storage

REM Check if .env.local exists
if not exist ".env.local" (
    echo 📝 Creating .env.local from template...
    copy .env.local.example .env.local >nul
    echo    Please update .env.local with your configuration if needed.
) else (
    echo ✅ .env.local already exists
)

REM Start Docker containers
echo 🐳 Starting Docker containers...
docker-compose up -d

REM Wait for services to be healthy
echo ⏳ Waiting for services to start...
timeout /t 5 /nobreak >nul

REM Check if Convex backend is running
echo 🔍 Checking Convex backend...
curl -s http://localhost:3210/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Convex backend is running at http://localhost:3210
) else (
    echo ⚠️  Convex backend might still be starting up...
)

REM Check if Convex dashboard is running
echo 🔍 Checking Convex dashboard...
curl -s http://localhost:6791 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Convex dashboard is running at http://localhost:6791
) else (
    echo ⚠️  Convex dashboard might still be starting up...
)

echo.
echo ==================================================
echo ✨ Local setup complete!
echo.
echo 📚 Next steps:
echo    1. Install dependencies: npm install
echo    2. Run development server: npm run dev
echo    3. Access the application: http://localhost:3000
echo    4. Access Convex dashboard: http://localhost:6791
echo.
echo 🔐 Test users (password: password123):
echo    - admin@test.com (Admin)
echo    - teacher@test.com (Teacher)
echo    - student@test.com (Student)
echo    - student2@test.com (Student)
echo.
echo 💡 To stop the services: docker-compose down
echo 💡 To reset everything: docker-compose down -v
echo ==================================================
pause