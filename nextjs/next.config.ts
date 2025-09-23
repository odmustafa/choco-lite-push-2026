import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.convex.cloud' },
      { protocol: 'https', hostname: 'convex.cloud' },
      { protocol: 'https', hostname: 'img.evbuc.com' },
      { protocol: 'https', hostname: 'www.eventbrite.com' },
    ],
  },
};

export default nextConfig;
