import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.brandfetch.io" },
      { protocol: "https", hostname: "chocolateandartshow.com" },
      { protocol: "https", hostname: "r2.chocolateandartshow.com" } //YOUR_R2_PUBLIC_DOMAIN
    ],
  },
};

export default nextConfig;

// Enable OpenNext Cloudflare adapter integration in dev
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
