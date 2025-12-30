import { watch as watchFiles } from "node:fs";
import path from "node:path";
import process from "node:process";
import type { Build } from "bun";
import { $ } from "bun";

function isSupportedTarget(target: string): target is Build.Target {
  if (!["darwin", "linux", "win32"].includes(process.platform)) return false;
  if (!["x64", "arm64"].includes(process.arch)) return false;
  if ("bun-windows-arm64" === target) return false;
  return true;
}

const args = Bun.argv.slice(2);
const watch = args.includes("--watch");

const rustInfo = await $`rustc -vV`.text();
const targetTriple = /host: (\S+)/g.exec(rustInfo)?.[1];
if (!targetTriple) {
  console.error("Failed to determine platform target triple");
}

/**
 * Build Executable
 * https://bun.sh/docs/bundler/executables
 */
async function buildBunSidecar() {
  const target = `bun-${process.platform}-${process.arch}`;
  console.log("Target:", target);
  const outfile =
    process.platform === "win32"
      ? `bun-${targetTriple}.exe`
      : `bun-${targetTriple}`;
  console.log("Outfile:", outfile);

  if (!isSupportedTarget(target)) {
    throw new Error(`Unsupported target: ${target}`);
  }

  await Bun.build({
    entrypoints: ["./src/main.ts"],
    compile: {
      target,
      outfile: path.join("./src-tauri/binaries", outfile),
    },
    naming: {
      asset: "[name].[ext]",
    },
    target: "bun",
  });
}

await buildBunSidecar();

if (watch) {
  const watcher = watchFiles(
    path.join(path.resolve(import.meta.dir, ".."), "src"),
    (event, filename) => {
      console.log(`Detected ${event} in ${filename}`);
      if (event === "change") {
        console.log("Building bun sidecar...");
        buildBunSidecar();
      }
    }
  );

  process.on("SIGINT", () => {
    // close watcher when Ctrl-C is pressed
    console.log("Closing watcher...");
    watcher.close();

    process.exit(0);
  });
} else if (process.platform === "win32") {
  await $`dir /s /a ./src-tauri/binaries/*`;
} else {
  await $`du -h ./src-tauri/binaries/*`;
}
