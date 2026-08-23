import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

process.env.NEXT_TELEMETRY_DISABLED = "1";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const suppressPath = fileURLToPath(
  new URL("./suppress-baseline-warning.cjs", import.meta.url)
);

const existingNodeOptions = process.env.NODE_OPTIONS ?? "";
process.env.NODE_OPTIONS = [
  existingNodeOptions,
  `--require ${JSON.stringify(suppressPath)}`,
]
  .filter(Boolean)
  .join(" ");

const args = ["build", ...process.argv.slice(2)];
const result = spawnSync(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
  env: process.env,
});

process.exit(result.status ?? 0);
