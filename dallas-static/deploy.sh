#!/bin/bash

# Deployment script for Chocolate and Art Show Dallas
# Deploys the static site to Cloudflare Workers

set -e  # Exit on error

echo "🍫 Chocolate and Art Show - Cloudflare Deployment"
echo "=================================================="
echo ""

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Error: Wrangler CLI is not installed"
    echo "Install it with: npm install -g wrangler"
    exit 1
fi

echo "✅ Wrangler CLI found"
echo ""

# Check if we're in the right directory
if [ ! -f "wrangler.jsonc" ]; then
    echo "❌ Error: wrangler.jsonc not found"
    echo "Please run this script from the dallas-static directory"
    exit 1
fi

echo "✅ Configuration file found"
echo ""

# Show what will be deployed
echo "📦 Deployment Configuration:"
echo "   Worker Name: choco-lite-workers"
echo "   Assets Directory: ./"
echo "   Bindings: ASSETS, R2_BUCKET, DB"
echo ""

# Ask for confirmation
read -p "Deploy to Cloudflare Workers? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Deployment cancelled"
    exit 0
fi

echo ""
echo "🚀 Deploying to Cloudflare Workers..."
echo ""

# Deploy
wrangler deploy

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Your site is now live at:"
echo "   Worker URL: https://choco-lite-workers.YOUR_SUBDOMAIN.workers.dev"
echo "   Custom Domain: https://chocolateandartshow.com (if configured)"
echo ""
echo "📊 View logs: wrangler tail"
echo "📈 View analytics: https://dash.cloudflare.com"
echo ""

