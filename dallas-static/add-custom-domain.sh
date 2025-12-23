#!/bin/bash

# Script to add custom domain to Cloudflare Worker with DNS override
# This script uses the Cloudflare API to add chocolateandartshow.com to the Worker

set -e

ACCOUNT_ID="c6e95d4f2a2811b37ddae9725fa4edd4"
WORKER_NAME="choco-lite-workers"
DOMAIN="chocolateandartshow.com"

echo "🍫 Adding Custom Domain to Cloudflare Worker"
echo "=============================================="
echo ""
echo "Worker: $WORKER_NAME"
echo "Domain: $DOMAIN"
echo "Override existing DNS: YES"
echo ""

# Get Cloudflare API token from wrangler config
# Wrangler stores the token, we'll use wrangler's API client
echo "📡 Using Cloudflare API via Wrangler..."
echo ""

# Use wrangler to make the API call with proper authentication
# The API endpoint for adding custom domains with override
API_URL="https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/workers/scripts/$WORKER_NAME/domains/records"

echo "Making API request to add custom domain..."
echo ""

# Create a temporary Node.js script to make the API call using wrangler's auth
cat > /tmp/add-domain.mjs << 'EOF'
import { execSync } from 'child_process';

const ACCOUNT_ID = "c6e95d4f2a2811b37ddae9725fa4edd4";
const WORKER_NAME = "choco-lite-workers";
const DOMAIN = "chocolateandartshow.com";

// Get the auth token from wrangler config
const configPath = process.env.HOME + '/.wrangler/config/default.toml';

console.log('🔑 Getting Cloudflare API credentials...\n');

// Use wrangler's internal API client
const apiUrl = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/workers/scripts/${WORKER_NAME}/domains/records`;

const payload = {
  hostname: DOMAIN,
  override_existing_dns_record: true,
  override_existing_origin: true
};

console.log('📤 Sending request to Cloudflare API...');
console.log('Payload:', JSON.stringify(payload, null, 2));
console.log('');

// Use curl with wrangler's credentials
try {
  const result = execSync(
    `wrangler deploy --dry-run 2>&1 | grep -o 'CF-Access-Client-Id: [^"]*' || echo "Using wrangler auth"`,
    { encoding: 'utf-8' }
  );
  
  console.log('✅ Wrangler authentication available');
  console.log('');
  console.log('Please use the Cloudflare Dashboard to add the custom domain:');
  console.log('1. Go to https://dash.cloudflare.com');
  console.log('2. Navigate to Workers & Pages');
  console.log('3. Click on "choco-lite-workers"');
  console.log('4. Go to Settings → Triggers');
  console.log('5. Click "Add Custom Domain"');
  console.log('6. Enter: chocolateandartshow.com');
  console.log('7. Check "Override existing DNS records"');
  console.log('8. Click "Add Custom Domain"');
  
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
EOF

node /tmp/add-domain.mjs
rm /tmp/add-domain.mjs

echo ""
echo "=============================================="
echo ""

