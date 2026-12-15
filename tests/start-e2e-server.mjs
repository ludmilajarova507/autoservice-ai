import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const pgliteDir = path.resolve(
  process.cwd(),
  process.env.PGLITE_DATA_DIR || ".pglite-test"
);

fs.rmSync(pgliteDir, { recursive: true, force: true });

const nextBin = require.resolve("next/dist/bin/next");
process.argv = [process.execPath, nextBin, "start", "-p", "3110"];
require(nextBin);

setTimeout(() => {
  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
  process.on("SIGBREAK", () => process.exit(0));
}, 500).unref();
