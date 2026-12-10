import type { NextConfig } from "next";

// Static export for closer-advent.replit.app: the calendar is the home page, files are linked as /advent/... from public/advent/.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
