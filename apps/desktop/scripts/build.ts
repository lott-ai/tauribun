import path from "node:path";
import process from "node:process";
import { $ } from "bun";

/**
 * Args
 */
const args = Bun.argv.slice(2);
const watch = args.includes("--watch") ? "--watch" : "";

/**
 * Target
 */
const rustInfo = await $`rustc -vV`.text();
const targetTriple = /host: (\S+)/g.exec(rustInfo)?.[1];
if (!targetTriple) {
  console.error("Failed to determine platform target triple");
}

/**
 * Paths
 */
const desktopRoot = path.resolve(import.meta.dir, "..");
const sourceFile = path.join(desktopRoot, "src/main.ts");
const binariesDir = path.join(desktopRoot, "src-tauri/binaries");
const ext = process.platform === "win32" ? ".exe" : "";
const outFilename = `bun-${targetTriple}${ext}`;
const outfile = path.join(binariesDir, outFilename);

/**
 * Build Executable
 * https://bun.sh/docs/bundler/executables
 */
await $`TMPDIR=.temp bun build ${sourceFile} --compile ${watch} --outfile ${outfile}`;

if (!args.includes("--watch")) {
  // Print size of generated binaries
  if (process.platform !== "win32") {
    await $`du -h ${binariesDir}/*`;
  } else {
    await $`dir /s /a ${binariesDir}/*`;
  }
}
