import type { NextConfig } from "next";

// Static export for GitHub Pages at noterikkirillov8.github.io/advent/. The page code links its files as /advent/...,
// so the site root is /advent and the files sit in public/ without an advent/ folder.
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/advent",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
