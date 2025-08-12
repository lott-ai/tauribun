import { createORPCClient } from "@orpc/client";
import { RPCLink, type SupportedMessagePort } from "@orpc/client/message-port";
import type { RouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { Command } from "@tauri-apps/plugin-shell";

import { createStdioAdapter } from "./adapter";
import type { Router } from "./router";

export type Client = RouterClient<Router>;

function createClient(port: SupportedMessagePort): RouterClient<Router> {
  const link = new RPCLink({ port });

  return createORPCClient(link);
}

function createSidecarPort(sidecar: string) {
  const command = Command.sidecar(sidecar);
  const childPromise = command.spawn();

  return createStdioAdapter({
    on: (_event, callback) => {
      command.stdout.on("data", (message) => {
        if (!message.startsWith("{")) {
          console.log(`[${sidecar}] debug:`, message.trim());

          return;
        }

        console.log(`[${sidecar}] response:`, message.trim());
        callback(message);
      });
    },
    write: async (message) => {
      console.log(`[${sidecar}] message:`, message);
      try {
        const child = await childPromise;
        await child.write(message);
      } catch (error) {
        console.error(`[${sidecar}] message failed:`, error);
      }
    },
  });
}

export function createSidecarClient(sidecar: string) {
  const port = createSidecarPort(sidecar);

  return createClient(port);
}

export function createQueryClient(client: RouterClient<Router>) {
  return createTanstackQueryUtils(client);
}
