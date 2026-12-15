import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "node_modules/**",
    ".agents/**",
    ".tmp-skills/**",
    ".tmp-video-skills/**",
    "video/out/**",
    "test-results/**",
    "playwright-report/**",
    ".pglite-data/**",
    ".pglite-test/**",
    "next-env.d.ts",
    ".netlify/**",
  ]),
]);

export default eslintConfig;
