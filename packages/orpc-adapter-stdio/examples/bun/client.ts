import { createORPCClient } from "@orpc/client";
import type { RouterClient } from "@orpc/server";

import { RPCLink } from "@tauribun/orpc-adapter-stdio/client";
import type { router } from "./router";

const child = Bun.spawn(["bun", "run", "server.ts"], {
  cwd: import.meta.dirname,
  stdin: "pipe",
  stdout: "pipe",
  stderr: "pipe",
});

const link = new RPCLink({
  stdio: {
    write: child.stdin.write,
    onMessage: async (callback) => {
      for await (const chunk of child.stdout[Symbol.asyncIterator]()) {
        const line = Buffer.from(chunk).toString();
        callback(line);
      }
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
