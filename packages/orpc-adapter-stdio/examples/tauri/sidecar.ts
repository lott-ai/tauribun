import { RPCHandler } from "@tauribun/orpc-adapter-stdio/server";
import { router } from "./router";

const handler = new RPCHandler(router);

handler.upgrade({
  onMessage: async (callback) => {
    for await (const chunk of Bun.stdin.stream()) {
      const line = Buffer.from(chunk).toString();
      callback(line);
    }
  },
  write: (chunk) => {
    process.stdout.write(`${chunk}\n`);
  },
});
