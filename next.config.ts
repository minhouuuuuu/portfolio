import type { NextConfig } from "next";
import { homeRewrites, redirects, rewrites } from "./lib/routing";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project so Next stops inferring the parent
  // ~/pnpm-lock.yaml as the root (it was emitting a warning at build time).
  turbopack: {
    root: __dirname,
  },

  experimental: {
    optimizePackageImports: ["gsap", "framer-motion", "three"],
    // The root layout is app/[lang] (plus app/(legacy) until slice S6a), so a
    // URL that matches no route has no layout to borrow:
    // app/global-not-found.tsx renders it instead.
    globalNotFound: true,
  },

  // English at the bare URL, French under /fr (lib/routing.ts, D-016).
  async redirects() {
    return redirects;
  },
  async rewrites() {
    return { beforeFiles: homeRewrites, afterFiles: rewrites, fallback: [] };
  },

  images: {
    // AVIF first — significantly smaller than WebP for the heavy project
    // thumbnails in public/photo; WebP is the fallback for non-AVIF browsers.
    formats: ["image/avif", "image/webp"],
    // Optimized variants are content-hashed, so cache them for a year.
    minimumCacheTTL: 31536000,
  },
};

export default nextConfig;
