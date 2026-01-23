import tailwindcss from "bun-plugin-tailwind";

const result = await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  plugins: [tailwindcss],
  minify: true,
});

if (!result.success) {
  console.error("Frontend build failed:");
  for (const log of result.logs) {
    console.error(log);
  }
  process.exit(1);
}

console.log("Frontend build complete:");
for (const output of result.outputs) {
  console.log(`  ${output.path}`);
}
