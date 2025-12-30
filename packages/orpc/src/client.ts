import { createORPCClient } from "@orpc/client";
import type { RouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { type Child, Command } from "@tauri-apps/plugin-shell";
import { isORPCMessage, RPCLink } from "orpc-adapter-stdio/client";

import type { Router } from "./router";

export type Client = RouterClient<Router>;

const sidecarCache = new Map<
  string,
  { command: Command<string>; thread: Promise<Child> }
>();

function getSidecar(sidecar: string) {
  const cached = sidecarCache.get(sidecar);
  if (cached) {
    return cached;
  }

  const command = Command.sidecar(sidecar);
  const threadPromise = command.spawn();

  sidecarCache.set(sidecar, { command, thread: threadPromise });

  command.on("error", (error) => {
    console.error("[@tauribun/orpc] error creating sidecar:", error);
  });

  command.on("close", () => {
    sidecarCache.delete(sidecar);
  });

  return { command, thread: threadPromise };
}

function createClient(sidecar: string): Client {
  const link = new RPCLink({
    stdio: {
      onMessage: (callback) => {
        if (typeof window === "undefined") return;

        const { command } = getSidecar(sidecar);
        command.stdout.on("data", (message) => {
          if (!isORPCMessage(message)) {
            console.log(`[${sidecar}] server: ${message}`);
          }
          callback(message);
        });
      },
      write: async (message) => {
        if (typeof window === "undefined") return;

        try {
          const { thread } = getSidecar(sidecar);
          const child = await thread;
          await child.write(message);
        } catch (error) {
          console.error(`[${sidecar}] message failed:`, error);
        }
      },
    },
  });

  return createORPCClient(link);
}

export function createQueryClient(sidecar: string) {
  const client = createClient(sidecar);

  return createTanstackQueryUtils(client);
}
