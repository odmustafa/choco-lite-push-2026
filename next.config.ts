import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.brandfetch.io" },
      { protocol: "https", hostname: "choco-lite.omnet.dev" },
      { protocol: "https", hostname: "pub-0de8c48739e94eea8446b0087bd93ff0.r2.dev" }
    ],
  },
};

export default nextConfig;

// Enable OpenNext Cloudflare adapter integration in dev
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
