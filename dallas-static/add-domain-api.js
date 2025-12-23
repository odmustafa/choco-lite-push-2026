#!/usr/bin/env node

/**
 * Add custom domain to Cloudflare Worker using API
 * This script adds chocolateandartshow.com with DNS override
 */

const { execSync } = require('child_process');
const https = require('https');

const ACCOUNT_ID = 'c6e95d4f2a2811b37ddae9725fa4edd4';
const WORKER_NAME = 'choco-lite-workers';
const DOMAIN = 'chocolateandartshow.com';

console.log('🍫 Adding Custom Domain to Cloudflare Worker');
console.log('==============================================\n');
console.log(`Worker: ${WORKER_NAME}`);
console.log(`Domain: ${DOMAIN}`);
console.log(`Override DNS: YES\n`);

// Get Cloudflare API token
// You need to set this as an environment variable or get it from wrangler
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

if (!API_TOKEN) {
  console.error('❌ Error: CLOUDFLARE_API_TOKEN environment variable not set\n');
  console.log('To get your API token:');
  console.log('1. Go to https://dash.cloudflare.com/profile/api-tokens');
  console.log('2. Create a token with "Workers Scripts:Edit" permission');
  console.log('3. Run: export CLOUDFLARE_API_TOKEN="your-token-here"');
  console.log('4. Run this script again\n');
  console.log('OR use the Cloudflare Dashboard (easier):');
  console.log('1. Go to https://dash.cloudflare.com');
  console.log('2. Navigate to Workers & Pages → choco-lite-workers');
  console.log('3. Settings → Triggers → Add Custom Domain');
  console.log('4. Enter: chocolateandartshow.com');
  console.log('5. Check "Override existing DNS records"');
  console.log('6. Click "Add Custom Domain"\n');
  process.exit(1);
}

const data = JSON.stringify({
  hostname: DOMAIN,
  override_existing_dns_record: true,
  override_existing_origin: true
});

const options = {
  hostname: 'api.cloudflare.com',
  port: 443,
  path: `/client/v4/accounts/${ACCOUNT_ID}/workers/scripts/${WORKER_NAME}/domains/records`,
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${API_TOKEN}`,
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('📡 Making API request to Cloudflare...\n');

const req = https.request(options, (res) => {
  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    try {
      const response = JSON.parse(responseData);
      
      if (response.success) {
        console.log('✅ Success! Custom domain added\n');
        console.log('Domain:', DOMAIN);
        console.log('Status:', response.result?.status || 'active');
        console.log('\n🌐 Your site will be available at:');
        console.log(`   https://${DOMAIN}\n`);
        console.log('Note: DNS propagation may take 5-15 minutes');
        console.log('SSL certificate provisioning may take 5-15 minutes\n');
      } else {
        console.error('❌ Error adding custom domain:\n');
        console.error(JSON.stringify(response.errors, null, 2));
        console.log('\n💡 Try using the Cloudflare Dashboard instead (see instructions above)');
      }
    } catch (error) {
      console.error('❌ Error parsing response:', error.message);
      console.error('Response:', responseData);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
  console.log('\n💡 Try using the Cloudflare Dashboard instead');
});

req.write(data);
req.end();

