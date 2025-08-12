import { $ } from "bun";

await Promise.all([
  $`next dev --turbopack --port ${process.env.FRONTEND_PORT}`,
  $`bun run ./scripts/build.ts --watch`,
]);
