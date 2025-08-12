import { createRouterClient } from "@orpc/server";
import { RPCHandler } from "@orpc/server/message-port";

import { createStdioAdapter } from "./adapter";
import { router } from "./router";

function createStdioPort() {
  return createStdioAdapter({
    on: async (_event, callback) => {
      // @ts-expect-error - bad bun types
      for await (const chunk of Bun.stdin.stream()) {
        const line = Buffer.from(chunk).toString();
        callback(line);
      }
    },
    write: (chunk) => {
      process.stdout.write(`${chunk}\n`);
    },
  });
}

export function createServer() {
  const port = createStdioPort();

  const handler = new RPCHandler(router);

  handler.upgrade(port);

  return createRouterClient(router);
}
