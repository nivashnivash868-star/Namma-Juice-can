import type { NextConfig } from "next";

const isGhPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGhPages ? "/Namma-Juice-can" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
