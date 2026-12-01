import type { NextConfig } from "next";

/**
 * Server build (src/proxy.ts calls the traffic analyze API on each request).
 * For a static-only ./out export, remove src/proxy.ts and restore `output: "export"`.
 */
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    // The Next image optimiser needs a server; static export serves pre-optimised WebP files instead.
    unoptimized: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
