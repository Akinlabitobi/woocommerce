#!/bin/bash

# ByKeerah Setup Script
# This script helps set up the development environment

echo "🎀 ByKeerah Luxury Fashion eCommerce Platform Setup"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js first."
  exit 1
fi

echo "✓ Node.js version: $(node -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
  echo "❌ Failed to install dependencies"
  exit 1
fi

echo "✓ Dependencies installed successfully"
echo ""

# Create .env.local
if [ ! -f .env.local ]; then
  echo "📝 Creating .env.local file..."
  cp .env.example .env.local
  echo "✓ .env.local created. Please update with your configuration."
else
  echo "✓ .env.local already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your API keys and configuration"
echo "2. Run 'npm run prisma:migrate' to set up the database"
echo "3. Run 'npm run dev' to start the development server"
echo ""
echo "Documentation: See README.md for more information"
