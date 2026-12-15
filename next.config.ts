import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: {
    "*": [
      "node_modules/.cache/**",
      "node_modules/@remotion/**",
      "node_modules/remotion/**",
      "node_modules/ffmpeg-static/**",
      "node_modules/@esbuild/**",
      "node_modules/@img/sharp-win32-x64/**",
      "video/**",
      "tests/**",
      ".pglite-data/**",
      ".pglite-test/**",
    ],
  },
};

export default nextConfig;
