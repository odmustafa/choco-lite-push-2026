# Setup Custom Domain for Cloudflare Worker

Your Worker is deployed, but we need to add the custom domain `chocolateandartshow.com` with DNS override.

## Problem

The domain `chocolateandartshow.com` already has DNS records (A, CNAME, etc.) managed externally, and Cloudflare won't override them automatically.

## Solution Options

### Option 1: Use Cloudflare Dashboard (Recommended - Easiest)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Workers & Pages**
3. Click on **choco-lite-workers**
4. Go to **Settings** → **Triggers**
5. Under **Custom Domains**, click **Add Custom Domain**
6. Enter: `chocolateandartshow.com`
7. **Check the box**: "Override existing DNS records" or "Replace existing DNS records"
8. Click **Add Custom Domain**

The dashboard UI will handle the DNS override automatically.

### Option 2: Delete Existing DNS Records First

If Option 1 doesn't work, you can delete the existing DNS records:

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Select your domain: **chocolateandartshow.com**
3. Go to **DNS** → **Records**
4. Find and delete any **A** or **CNAME** records for:
   - `chocolateandartshow.com` (root domain)
   - `www.chocolateandartshow.com` (if exists)
5. Then add the custom domain to your Worker (Option 1 above)

### Option 3: Use Cloudflare API with cURL

If you have a Cloudflare API token with proper permissions:

```bash
# Set your API token
export CF_API_TOKEN="your-api-token-here"

# Add custom domain with override
curl -X PUT "https://api.cloudflare.com/client/v4/accounts/c6e95d4f2a2811b37ddae9725fa4edd4/workers/scripts/choco-lite-workers/domains/records" \
  -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "hostname": "chocolateandartshow.com",
    "override_existing_dns_record": true,
    "override_existing_origin": true
  }'
```

### Option 4: Use Cloudflare Wrangler (if supported in future versions)

```bash
# This may work in future versions of Wrangler
wrangler deploy --custom-domain chocolateandartshow.com --override-dns
```

## After Adding Custom Domain

Once the custom domain is added, your site will be accessible at:
- ✅ `https://chocolateandartshow.com`
- ✅ `https://www.chocolateandartshow.com` (if you add www as well)

Cloudflare will automatically:
- Create the necessary DNS records
- Provision SSL certificate
- Route traffic to your Worker

## Verify Deployment

Test your site:
```bash
curl -I https://chocolateandartshow.com
```

You should see:
- Status: `200 OK`
- Server: `cloudflare`
- Your HTML content

## Troubleshooting

### DNS Records Not Updating

If DNS records aren't updating:
1. Wait 5-10 minutes for propagation
2. Clear your browser cache
3. Use incognito/private browsing
4. Check DNS: `dig chocolateandartshow.com`

### SSL Certificate Issues

If you see SSL errors:
1. Wait for certificate provisioning (can take 5-15 minutes)
2. Check certificate status in Cloudflare Dashboard
3. Ensure domain is active in Cloudflare

### Still Seeing Old Site

If you still see the old site:
1. Clear Cloudflare cache: Dashboard → Caching → Purge Everything
2. Clear browser cache
3. Check Worker logs: `wrangler tail`

## Current Status

- ✅ Worker deployed: `choco-lite-workers`
- ✅ Worker URL: https://choco-lite-workers.twilight-dew-8160.workers.dev
- ⏳ Custom domain: Pending setup
- 🎯 Target: https://chocolateandartshow.com

## Recommended Next Step

**Use Option 1 (Cloudflare Dashboard)** - it's the easiest and most reliable method!

