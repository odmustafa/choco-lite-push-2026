/**
 * Cloudflare Worker for serving static Chocolate and Art Show website
 * Serves files from the ASSETS binding with proper MIME types and caching
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let pathname = url.pathname;

    // Redirect root to index.html
    if (pathname === '/' || pathname === '') {
      pathname = '/index.html';
    }

    // Try to fetch the asset
    try {
      const asset = await env.ASSETS.fetch(new URL(pathname, request.url));
      
      if (asset.status === 404) {
        // If asset not found, try serving index.html (for SPA routing)
        const indexAsset = await env.ASSETS.fetch(new URL('/index.html', request.url));
        return new Response(indexAsset.body, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      }

      // Clone the response to modify headers
      const response = new Response(asset.body, asset);
      
      // Add caching headers based on file type
      const headers = new Headers(response.headers);
      
      // Cache static assets for longer
      if (pathname.match(/\.(js|css|png|jpg|jpeg|gif|webp|svg|woff|woff2|ttf|eot)$/)) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (pathname.match(/\.(html|json)$/)) {
        headers.set('Cache-Control', 'public, max-age=3600');
      }
      
      // Add security headers
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('X-Frame-Options', 'SAMEORIGIN');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
      
    } catch (error) {
      return new Response('Internal Server Error', { status: 500 });
    }
  },
};

