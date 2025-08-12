import path from "node:path";
import process from "node:process";
import { $ } from "bun";

const args = Bun.argv.slice(2);
const cwd = process.cwd();

const rustInfo = await $`rustc -vV`.text();
const targetTriple = /host: (\S+)/g.exec(rustInfo)?.[1];
if (!targetTriple) {
  console.error("Failed to determine platform target triple");
}

const ext = process.platform === "win32" ? ".exe" : "";
const outFilename = `bun-${targetTriple}${ext}`;

const sourceFile = path.join(cwd, "src/backend/bun.ts");
const binariesDir = path.join(cwd, "src-tauri/binaries");
const outfile = path.join(binariesDir, outFilename);
const watch = args.includes("--watch") ? "--watch" : "";

// Build Bun https://bun.sh/docs/bundler/executables
await $`TMPDIR=.temp bun build ${sourceFile} --compile ${watch} --outfile ${outfile}`;

if (!args.includes("--watch")) {
  // Print size of generated binaries
  if (process.platform !== "win32") {
    await $`du -h ${binariesDir}/*`;
  } else {
    await $`dir /s /a ${binariesDir}/*`;
  }
}
