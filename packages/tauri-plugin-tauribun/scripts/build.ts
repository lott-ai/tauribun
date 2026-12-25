import { existsSync, mkdirSync } from "node:fs";

const outDir = "dist";

// Ensure output directory exists
if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

// Build ESM
const esmResult = await Bun.build({
  entrypoints: ["src/index.ts"],
  outdir: outDir,
  format: "esm",
  target: "browser",
  external: ["@tauri-apps/api", "@orpc/*", "orpc-adapter-stdio/*", "zod"],
  naming: "[name].js",
});

if (!esmResult.success) {
  console.error("ESM build failed:");
  for (const log of esmResult.logs) {
    console.error(log);
  }
  process.exit(1);
}

// Generate TypeScript declarations using tsc
const tscResult = Bun.spawnSync([
  "bunx",
  "tsc",
  "--ignoreConfig",
  "src/index.ts",
  "--types",
  "bun,node",
  "--declaration",
  "--emitDeclarationOnly",
  "--outDir",
  outDir,
  "--moduleResolution",
  "bundler",
  "--module",
  "ESNext",
  "--target",
  "ESNext",
  "--esModuleInterop",
  "--skipLibCheck",
]);

if (tscResult.exitCode !== 0) {
  console.error("TypeScript declaration generation failed:");
  console.error(tscResult.stderr.toString());
  process.exit(1);
}

console.log("Build completed successfully!");
console.log(`  ESM: ${outDir}/index.js`);
console.log(`  Types: ${outDir}/index.d.ts`);
