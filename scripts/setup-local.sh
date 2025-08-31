#!/bin/bash

echo "🚀 Setting up Jaagrut Local Development Environment"
echo "=================================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"

# Create necessary directories
echo "📁 Creating data directories..."
mkdir -p data/convex
mkdir -p data/storage

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local from template..."
    cp .env.local.example .env.local
    echo "   Please update .env.local with your configuration if needed."
else
    echo "✅ .env.local already exists"
fi

# Start Docker containers
echo "🐳 Starting Docker containers..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to start..."
sleep 5

# Check if Convex backend is running
echo "🔍 Checking Convex backend..."
if curl -s http://localhost:3210/health > /dev/null; then
    echo "✅ Convex backend is running at http://localhost:3210"
else
    echo "⚠️  Convex backend might still be starting up..."
fi

# Check if Convex dashboard is running
echo "🔍 Checking Convex dashboard..."
if curl -s http://localhost:6791 > /dev/null; then
    echo "✅ Convex dashboard is running at http://localhost:6791"
else
    echo "⚠️  Convex dashboard might still be starting up..."
fi

echo ""
echo "=================================================="
echo "✨ Local setup complete!"
echo ""
echo "📚 Next steps:"
echo "   1. Install dependencies: npm install"
echo "   2. Run development server: npm run dev"
echo "   3. Access the application: http://localhost:3000"
echo "   4. Access Convex dashboard: http://localhost:6791"
echo ""
echo "🔐 Test users (password: password123):"
echo "   - admin@test.com (Admin)"
echo "   - teacher@test.com (Teacher)"
echo "   - student@test.com (Student)"
echo "   - student2@test.com (Student)"
echo ""
echo "💡 To stop the services: docker-compose down"
echo "💡 To reset everything: docker-compose down -v"
echo "=================================================="