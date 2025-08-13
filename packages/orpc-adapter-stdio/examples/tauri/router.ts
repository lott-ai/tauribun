import { os } from "@orpc/server";
import * as z from "zod";

export const router = {
  ping: os
    .route({
      method: "POST",
      path: "/",
      summary: "Ping-pong",
    })
    .input(
      z.object({
        message: z.string(),
      })
    )
    .output(
      z.object({
        message: z.string(),
      })
    )
    .handler(async ({ input }) => {
      console.log("ping.handler", input);
      return {
        message: "Pong!",
      };
    }),
};

export type Router = typeof router;
