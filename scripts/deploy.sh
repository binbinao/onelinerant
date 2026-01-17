#!/bin/bash
set -e

echo "Building project..."
npm run build

echo "Checking environment variables..."
if [ ! -f .env ]; then
  echo "Error: .env file not found. Please create it from .env.example"
  exit 1
fi

echo "Installing production dependencies..."
npm ci --production

echo "Deployment preparation complete!"
echo "To start the server, run: npm start"
