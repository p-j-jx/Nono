import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.NONO_PREVIEW === "1" ? { distDir: ".next-preview" } : {}),
};

export default nextConfig;
