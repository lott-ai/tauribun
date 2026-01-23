import { getLogger } from "@logtape/logtape";
import type { AnyRouter } from "@orpc/server";
import { RPCHandler } from "orpc-adapter-stdio/server";

// ============================================================================
// Server API (for Bun Sidecar)
// ============================================================================

// Declare Bun types for the server-side code (only used in Bun environment)
declare const Bun:
  | {
      stdin: {
        stream(): AsyncIterable<Uint8Array>;
      };
    }
  | undefined;

/**
 * Creates and starts an oRPC server in the Bun sidecar
 *
 * This should be called in your sidecar's main.ts file.
 * It sets up the oRPC handler to communicate via stdin/stdout.
 *
 * @param serverName - The name/identifier for this server (for logging)
 * @param router - The oRPC router definition
 *
 * @example
 * ```typescript
 * import { createServer } from 'tauri-plugin-tauribun';
 * import { os } from '@orpc/server';
 * import * as z from 'zod';
 *
 * createServer('my-server', {
 *   ping: os
 *     .route({ method: 'POST', path: '/' })
 *     .input(z.object({ message: z.string() }))
 *     .output(z.object({ message: z.string() }))
 *     .handler(async ({ input }) => {
 *       return { message: `Pong: ${input.message}` };
 *     }),
 * });
 * ```
 */
export function createServer<T extends AnyRouter>(
  serverName: string,
  router: T
): void {
  const logger = getLogger(["tauri-plugin-tauribun", "server", serverName]);

  // Check if we're running in Bun
  if (typeof Bun === "undefined") {
    logger.warn("createServer should only be called in a Bun environment", {
      serverName,
    });
    return;
  }

  logger.info("Starting oRPC server...", { serverName });

  const handler = new RPCHandler(router);

  handler.upgrade({
    onMessage: async (callback) => {
      // Read from stdin using Bun's stream API
      for await (const chunk of Bun.stdin.stream()) {
        const line = Buffer.from(chunk).toString();
        callback(line);
      }
    },
    write: (chunk) => {
      // Write to stdout
      process.stdout.write(chunk);
    },
  });

  logger.info("oRPC server ready", { serverName });
}
