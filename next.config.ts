import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.NEXT_PUBLIC_PREVIEW_PATH
    ? {
        output: "export",
        basePath: process.env.NEXT_PUBLIC_PREVIEW_PATH,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  experimental: { serverActions: { bodySizeLimit: "24mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
