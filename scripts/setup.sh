#!/bin/bash

echo "🚀 Setting up 3D Model Viewer..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
# Database
DATABASE_URL="file:./dev.db"

# Next.js
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
EOF
    echo "✅ .env file created"
else
    echo "ℹ️  .env file already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."
yarn install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
yarn prisma generate

# Push database schema
echo "💾 Creating database tables..."
yarn prisma db push

echo ""
echo "✨ Setup complete! Run 'yarn dev' to start the development server."
echo ""

