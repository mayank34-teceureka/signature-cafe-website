import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: false,
    minimumCacheTTL: 31536000,
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440, 1920],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  transpilePackages: ["three"],
  outputFileTracingExcludes: {
    "*": ["./blender/**", "./docs/**", "./tests/**"],
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
