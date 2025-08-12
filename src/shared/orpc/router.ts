import { os } from "@orpc/server";
import * as z from "zod";

export const router = {
  sayHello: os
    .route({
      method: "POST",
      path: "/",
      summary: "Say hello",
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
    .handler(async () => {
      console.log("sayHello.context");
      return {
        message: "Hello, world!",
      };
    }),
};

export type Router = typeof router;
