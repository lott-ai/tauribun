import { $ } from "bun";
import { getLogger } from "@logtape/logtape";
import { os } from "@orpc/server";
import * as z from "zod";

// Get a child logger for the router module
const pingLogger = getLogger(["router", "ping"]);
const execLogger = getLogger(["router", "exec"]);

export const router = {
  ping: os
    .route({
      method: "POST",
      path: "/ping",
      summary: "Ping-pong",
    })
    .input(z.object({ message: z.string() }))
    .handler(async ({ input }) => {
      pingLogger.info`input: ${input}`;
      const output = `Pong! ${input.message}`;
      pingLogger.info`output: ${output}`;

      return output;
    }),

  exec: os
    .route({
      method: "POST",
      path: "/exec",
      summary: "Execute a command",
    })
    .input(z.object({ command: z.string(), args: z.array(z.string()) }))
    .handler(async ({ input }) => {
      execLogger.info`input: ${input.command} ${input.args.join(" ")}`;

      try {
        const output = await $`${input.command} ${input.args.join(" ")}`.text();

        execLogger.info`output: ${output}`;

        return output;
      } catch (error) {
        execLogger.error`${error}`;
        return error instanceof Error ? error.message : String(error);
      }
    }),
};

export type Router = typeof router;
