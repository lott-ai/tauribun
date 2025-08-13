import type { ClientContext } from "@orpc/client";
import type { StandardRPCLinkOptions } from "@orpc/client/standard";
import { StandardRPCLink } from "@orpc/client/standard";

import type { LinkStdioClientOptions } from "./link-client";
import { LinkStdioClient } from "./link-client";

export interface RPCLinkOptions<T extends ClientContext>
  extends Omit<
      StandardRPCLinkOptions<T>,
      "url" | "method" | "fallbackMethod" | "maxUrlLength"
    >,
    LinkStdioClientOptions {}

/**
 * The RPC Link for common message port implementations.
 *
 * @see {@link https://orpc.unnoq.com/docs/client/rpc-link RPC Link Docs}
 * @see {@link https://orpc.unnoq.com/docs/adapters/stdio Stdio Adapter Docs}
 */
export class RPCLink<T extends ClientContext> extends StandardRPCLink<T> {
  constructor(options: RPCLinkOptions<T>) {
    const linkClient = new LinkStdioClient(options);
    super(linkClient, { ...options, url: "orpc:/" });
  }
}
