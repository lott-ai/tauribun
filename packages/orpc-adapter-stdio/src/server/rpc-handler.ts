/** biome-ignore-all lint/suspicious/noExplicitAny: override */
import type { Context, Router } from "@orpc/server";
import type { StandardRPCHandlerOptions } from "@orpc/server/standard";
import { StandardRPCHandler } from "@orpc/server/standard";

import { StdioHandler } from "./handler";

/**
 * RPC Handler for common message port implementations.
 *
 * @see {@link https://orpc.unnoq.com/docs/rpc-handler RPC Handler Docs}
 * @see {@link https://orpc.unnoq.com/docs/adapters/stdio Stdio Adapter Docs}
 */
export class RPCHandler<T extends Context> extends StdioHandler<T> {
  constructor(
    router: Router<any, T>,
    options: NoInfer<StandardRPCHandlerOptions<T>> = {}
  ) {
    super(new StandardRPCHandler(router, options));
  }
}
