# Cloudflare Workers Deployment Guide

This guide explains how to deploy the Chocolate and Art Show Dallas static website to Cloudflare Workers.

## Prerequisites

1. **Cloudflare Account** with Workers enabled
2. **Wrangler CLI** installed globally
3. **Git repository** connected to Cloudflare (already done ✅)

## Installation

If you don't have Wrangler installed:

```bash
npm install -g wrangler
```

## Authentication

Login to Cloudflare (if not already logged in):

```bash
wrangler login
```

This will open a browser window to authenticate.

## Deployment

### Option 1: Deploy from Local Machine

From the `dallas-static` directory:

```bash
cd dallas-static
wrangler deploy
```

### Option 2: Deploy via Git Push (Recommended)

Since your Git repository is already connected to Cloudflare:

1. **Commit and push your changes:**
   ```bash
   git add .
   git commit -m "Configure for Cloudflare Workers deployment"
   git push
   ```

2. **Cloudflare will automatically deploy** when you push to your connected branch

## Configuration Files

### `wrangler.jsonc`
- **name**: `choco-lite-workers` (your Worker name)
- **main**: `worker.js` (the Worker script)
- **assets.directory**: `./` (serves all files in dallas-static/)
- **assets.binding**: `ASSETS` (the binding name used in worker.js)

### `worker.js`
- Serves static files from the ASSETS binding
- Handles routing (redirects `/` to `/index.html`)
- Sets proper caching headers
- Adds security headers

## Custom Domain Setup

To use `chocolateandartshow.com`:

1. Go to Cloudflare Dashboard → Workers & Pages
2. Click on your Worker (`choco-lite-workers`)
3. Go to **Settings** → **Triggers**
4. Click **Add Custom Domain**
5. Enter: `chocolateandartshow.com`
6. Click **Add Custom Domain**

Cloudflare will automatically configure DNS and SSL.

## Verify Deployment

After deployment, your site will be available at:
- **Worker URL**: `https://choco-lite-workers.YOUR_SUBDOMAIN.workers.dev`
- **Custom Domain**: `https://chocolateandartshow.com` (after domain setup)

## Troubleshooting

### Assets Not Loading

If assets (CSS, JS, images) aren't loading:

1. Check the browser console for 404 errors
2. Verify file paths in `index.html` are relative (e.g., `assets/js/script.js`)
3. Check `.wrangler-ignore` isn't excluding necessary files

### Worker Script Errors

View logs:
```bash
wrangler tail
```

### Clear Cache

If changes aren't appearing:
1. Clear browser cache
2. Use incognito/private browsing
3. Add `?v=timestamp` to URLs for cache busting

## File Structure

```
dallas-static/
├── worker.js              # Cloudflare Worker script
├── wrangler.jsonc         # Wrangler configuration
├── .wrangler-ignore       # Files to exclude from deployment
├── index.html             # Main HTML file
├── config.js              # Site configuration
├── admin-config.html      # Admin dashboard
└── assets/
    ├── css/
    └── js/
        ├── populate-content.js
        ├── carousel.js
        └── hamburger-menu.js
```

## Updating the Site

1. Make changes to files in `dallas-static/`
2. Test locally: `python3 -m http.server 8000`
3. Commit changes: `git add . && git commit -m "Update site"`
4. Push to deploy: `git push`
5. Cloudflare automatically deploys the latest commit

## Environment Variables

If you need to add environment variables:

```bash
wrangler secret put SECRET_NAME
```

Or add to `wrangler.jsonc`:
```json
{
  "vars": {
    "ENVIRONMENT": "production"
  }
}
```

## Monitoring

- **Analytics**: Cloudflare Dashboard → Workers & Pages → Analytics
- **Logs**: `wrangler tail` (real-time logs)
- **Errors**: Cloudflare Dashboard → Workers & Pages → Logs

## Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)
- [Workers Assets Docs](https://developers.cloudflare.com/workers/static-assets/)

