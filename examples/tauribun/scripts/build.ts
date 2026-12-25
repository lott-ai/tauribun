import type { Build } from "bun";
import { $ } from "bun";
import { existsSync, mkdirSync, watch as watchFiles } from "node:fs";
import path from "node:path";
import process from "node:process";

const args = Bun.argv.slice(2);
const watch = args.includes("--watch");

const rustInfo = await $`rustc -vV`.text();
const targetTriple = /host: (\S+)/g.exec(rustInfo)?.[1];
if (!targetTriple) {
  console.error("Failed to determine platform target triple");
}

// Workspace root is two levels up from examples/tauri-app
const workspaceRoot = path.resolve(import.meta.dir, "../../..");
const targetDebugBinaries = path.join(workspaceRoot, "target/debug/binaries");
const srcTauriBinaries = path.join(import.meta.dir, "../src-tauri/binaries");

function isSupportedTarget(target: string): target is Build.CompileTarget {
  if (!["darwin", "linux", "win32"].includes(process.platform)) return false;
  if (!["x64", "arm64"].includes(process.arch)) return false;
  if ("bun-windows-arm64" === target) return false;
  return true;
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
      ? `bun-server-${targetTriple}.exe`
      : `bun-server-${targetTriple}`;
  console.log("Outfile:", outfile);

  if (!isSupportedTarget(target)) {
    throw new Error(`Unsupported target: ${target}`);
  }

  // Ensure output directories exist
  if (watch && !existsSync(targetDebugBinaries)) {
    mkdirSync(targetDebugBinaries, { recursive: true });
  }

  if (!existsSync(srcTauriBinaries)) {
    mkdirSync(srcTauriBinaries, { recursive: true });
  }

  const nodeEnv =
    process.env.NODE_ENV ?? (watch ? "development" : "production");

  // Build to src-tauri/binaries for bundling
  const result = await Bun.build({
    entrypoints: ["./src-bun/main.ts"],
    compile: {
      target,
      outfile: path.join(srcTauriBinaries, outfile),
      // Release builds are compiled to machine code, and the parts of Bun that
      // the sidecar never uses are removed. This makes it about half the size
      // and faster to start. Both options are experimental in Bun 1.5.
      // https://bun.com/docs/compiler/size
      aot: !watch,
      trim: !watch,
    },
    define: {
      "process.env.NODE_ENV": JSON.stringify(nodeEnv),
    },
    naming: {
      asset: "[name].[ext]",
    },
    target: "bun",
  });

  if (!result.success) {
    console.error("Bun sidecar build failed:");
    for (const log of result.logs) {
      console.error(log);
    }
    process.exit(1);
  }

  // Copy to target/debug/binaries for dev mode (Cargo workspace)
  if (watch) {
    const srcPath = path.join(srcTauriBinaries, outfile);
    const destPath = path.join(targetDebugBinaries, outfile);
    await $`cp ${srcPath} ${destPath}`;
    console.log(`Copied sidecar to ${destPath}`);
  }
}

await buildBunSidecar();

if (watch) {
  const watcher = watchFiles(
    path.join(path.resolve(import.meta.dir, ".."), "src-bun"),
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
  console.log("\nBuilt sidecars:");
  await $`du -h ${srcTauriBinaries}/*`;
}
