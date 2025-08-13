import { createORPCClient } from "@orpc/client";
import type { RouterClient } from "@orpc/server";
import { Command } from "@tauri-apps/plugin-shell";

import { RPCLink } from "@tauribun/orpc-adapter-stdio/client";
import type { router } from "./router";

const command = Command.sidecar("binaries/sidecar");
const childPromise = command.spawn();

const link = new RPCLink({
  stdio: {
    onMessage: (callback) => {
      command.stdout.on("data", (message) => {
        if (!message.startsWith("{")) {
          // Prevent non-RPC messages from being processed by the client
          console.log("[binaries/sidecar]:", message.trim());
          return;
        }

        callback(message);
      });
    },
    write: async (message) => {
      const child = await childPromise;
      await child.write(message);
    },
  },
});

const client: RouterClient<typeof router> = createORPCClient(link);

client
  .ping({
    message: "Hello!",
  })
  .then((response) => {
    console.log("response", response);
  });
