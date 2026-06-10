import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ["@deepgram/sdk", "replicate"],
  turbopack: {
    root: repoRoot,
  },
  typedRoutes: true,
};

export default nextConfig;
