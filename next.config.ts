import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
  // Next 16 blocks dev-server requests from non-localhost origins by default.
  // Allow access from the local network so the app works when opened from
  // another device on the same LAN (phone, tablet, second laptop, etc.).
  allowedDevOrigins: [
    "192.168.1.167",
    "192.168.1.*",
    "192.168.0.*",
    "10.0.0.*",
    "*.local",
  ],
};

export default nextConfig;
