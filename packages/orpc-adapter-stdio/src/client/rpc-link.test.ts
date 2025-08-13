// /** biome-ignore-all lint/suspicious/noExplicitAny: <explanation> */

// import { beforeEach, describe, expect, it } from "bun:test";
// import { createORPCClient } from "@orpc/client";
// import {
//   decodeRequestMessage,
//   encodeResponseMessage,
//   MessageType,
// } from "@orpc/standard-server-peer";

// import { RPCLink } from "./rpc-link";

// describe("rpcLink", () => {
//   let orpc: any;
//   let sentMessages: any[];
//   let clientPort: any;
//   let serverPort: any;

//   beforeEach(() => {
//     const child = Bun.spawn(["bun", "run"], {
//       stdin: 'pipe'
//     });

//     sentMessages = [];
//     serverPort.addEventListener("message", (event: any) => {
//       sentMessages.push(event.data);
//     });

//     orpc = createORPCClient(
//       new RPCLink({
//         stdio: {
//           stdin: child.stdout,
//           stdout: serverPort,
//         },
//       })
//     );
//   });

//   it("on success", async () => {
//     expect(orpc.ping("input")).resolves.toEqual("pong");

//     await waitFor(() => expect(sentMessages.length).toBe(1));

//     const [id, , payload] = await decodeRequestMessage(sentMessages[0]);

//     expect(id).toBeTypeOf("string");
//     expect(payload).toEqual({
//       url: new URL("orpc:/ping"),
//       body: { json: "input" },
//       headers: {},
//       method: "POST",
//     });

//     serverPort.postMessage(
//       await encodeResponseMessage(id, MessageType.RESPONSE, {
//         body: { json: "pong" },
//         status: 200,
//         headers: {},
//       })
//     );
//   });

//   it("on success with blob", async () => {
//     expect(orpc.ping(new Blob(["input"]))).resolves.toEqual("pong");

//     await waitFor(() => expect(sentMessages.length).toBe(1));

//     const [id, , payload] = await decodeRequestMessage(sentMessages[0]);

//     expect(id).toBeTypeOf("string");
//     expect(payload).toEqual({
//       url: new URL("orpc:/ping"),
//       body: expect.any(FormData),
//       headers: expect.any(Object),
//       method: "POST",
//     });

//     serverPort.postMessage(
//       await encodeResponseMessage(id, MessageType.RESPONSE, {
//         body: { json: "pong" },
//         status: 200,
//         headers: {},
//       })
//     );
//   });

//   it("on close", async () => {
//     expect(orpc.ping("input")).rejects.toThrow(/aborted/);

//     await new Promise((resolve) => setTimeout(resolve, 0));

//     serverPort.close();
//   });
// });

// /**
//  * Adapted from https://vitest.dev/api/vi.html#vi-waitfor
//  */
// function waitFor(condition: () => boolean) {
//   return new Promise((resolve, reject) => {
//     let timeout: NodeJS.Timeout | null = null;

//     const interval = setInterval(() => {
//       if (condition()) {
//         clearInterval(interval);
//         if (timeout) {
//           clearTimeout(timeout);
//         }

//         resolve(true);
//       }
//     }, 50);

//     timeout = setTimeout(() => {
//       clearInterval(interval);
//       reject(new Error("Timeout"));
//     }, 1000);
//   });
// }
