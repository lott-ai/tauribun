import { createORPCClient } from "@orpc/client";
import type { RouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { Command } from "@tauri-apps/plugin-shell";
import { RPCLink } from "orpc-adapter-stdio/client";

import type { Router } from "./router";

export type Client = RouterClient<Router>;

export function createClient(sidecar: string): Client {
  const command = Command.sidecar(sidecar);
  const childPromise = command.spawn();

  const link = new RPCLink({
    stdio: {
      onMessage: (callback) => {
        command.stdout.on("data", (message) => {
          console.log(`[${sidecar}] server:`, message);
          callback(message);
        });
      },
      write: async (message) => {
        console.log(`[${sidecar}] client:`, message);
        try {
          const child = await childPromise;
          await child.write(message);
        } catch (error) {
          console.error(`[${sidecar}] message failed:`, error);
        }
      },
    },
  });

  return createORPCClient(link);
}

export function createQueryClient(client: RouterClient<Router>) {
  return createTanstackQueryUtils(client);
}
