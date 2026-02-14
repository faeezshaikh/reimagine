#!/bin/bash

# Reimagine - Quick Start Script

set -e

echo "🎨 Reimagine - Quick Start"
echo "=========================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  No .env file found. Creating from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "📝 IMPORTANT: Edit .env and add your OPENAI_API_KEY before continuing!"
    echo "   Then run this script again."
    echo ""
    exit 1
fi

# Check if OPENAI_API_KEY is set
if ! grep -q "OPENAI_API_KEY=sk-" .env; then
    echo "⚠️  OPENAI_API_KEY not set in .env"
    echo "📝 Please edit .env and add your OpenAI API key"
    echo "   Get one from: https://platform.openai.com/api-keys"
    echo ""
    exit 1
fi

echo "1️⃣  Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker Desktop first."
    echo "   Download from: https://www.docker.com/products/docker-desktop"
    exit 1
fi
echo "✅ Docker is installed"
echo ""

echo "2️⃣  Starting Postgres and Redis..."
docker-compose up -d
echo "✅ Services started"
echo ""

echo "3️⃣  Waiting for services to be ready..."
sleep 3
echo "✅ Services ready"
echo ""

echo "4️⃣  Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

echo "5️⃣  Setting up database..."
npx prisma generate
npx prisma db push
echo "✅ Database schema created"
echo ""

echo "6️⃣  Seeding presets..."
npm run db:seed
echo "✅ Presets seeded"
echo ""

echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Start the dev server:  npm run dev"
echo "   2. In a new terminal, start Inngest:  npx inngest-cli@latest dev"
echo "   3. Open http://localhost:3000"
echo ""
echo "📚 Useful commands:"
echo "   - View database:  npm run db:studio"
echo "   - Stop services:  docker-compose down"
echo "   - View logs:      docker-compose logs -f"
echo ""
