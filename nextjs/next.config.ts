import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: (() => {
      const patterns: { protocol: 'https', hostname: string }[] = [
        { protocol: 'https', hostname: '*.convex.cloud' },
        { protocol: 'https', hostname: 'convex.cloud' },
        { protocol: 'https', hostname: 'img.evbuc.com' },
        { protocol: 'https', hostname: 'www.eventbrite.com' },
        // Clerk avatars
        { protocol: 'https', hostname: 'images.clerk.dev' },
        { protocol: 'https', hostname: 'img.clerk.com' },
        // Allow Cloudflare R2 public/cdn reads
        { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
      ];
      if (process.env.R2_PUBLIC_DOMAIN) {
        patterns.push({ protocol: 'https', hostname: process.env.R2_PUBLIC_DOMAIN! });
      }
      if (process.env.R2_PUBLIC_DEV_URL) {
        try {
          const devHost = new URL(process.env.R2_PUBLIC_DEV_URL).hostname;
          patterns.push({ protocol: 'https', hostname: devHost });
        } catch { }
      }
      return patterns;
    })(),
  },
};

export default nextConfig;
