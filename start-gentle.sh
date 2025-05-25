#!/bin/bash

# Script to start the Gentle forced alignment service
# This script helps set up the Docker container for word alignment

echo "Setting up Gentle Forced Alignment Service"
echo "========================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "✓ Docker is installed"

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Docker daemon is not running. Please start Docker first."
    exit 1
fi

echo "✓ Docker daemon is running"

# Pull the Gentle image if not already available
echo "📥 Pulling Gentle Docker image (this may take a while on first run)..."
docker pull lowerquality/gentle

if [ $? -ne 0 ]; then
    echo "❌ Failed to pull Gentle Docker image"
    exit 1
fi

echo "✓ Gentle Docker image is ready"

# Check if port 8765 is already in use
if lsof -i :8765 &> /dev/null; then
    echo "⚠️  Port 8765 is already in use"
    echo "Checking if it's already a Gentle container..."
    
    # Try to reach Gentle service
    if curl -s http://localhost:8765/ &> /dev/null; then
        echo "✓ Gentle service is already running on port 8765"
        echo "You can proceed with word alignment generation."
        exit 0
    else
        echo "❌ Port 8765 is occupied by a different service"
        echo "Please stop the service using port 8765 or use a different port"
        exit 1
    fi
fi

# Start the Gentle container
echo "🚀 Starting Gentle service on port 8765..."
echo "Note: This will run in the background. Use Ctrl+C to stop."

docker run --rm -p 8765:8765 lowerquality/gentle

echo "Gentle service stopped."
