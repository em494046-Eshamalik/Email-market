import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow processing of xlsx and googleapis
  serverExternalPackages: ["googleapis", "pg"],
};

export default nextConfig;
