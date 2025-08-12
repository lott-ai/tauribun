/** biome-ignore-all lint/suspicious/noExplicitAny: allow for unused functions arguments */

type MessagePortStdioEventCallback = (event?: { data: any }) => void;
type MessagePortStdioPostMessage = (data: any) => void;

interface MessagePortStdio {
  on: <T extends string>(
    event: T,
    callback: MessagePortStdioEventCallback
  ) => void;

  postMessage: MessagePortStdioPostMessage;
}

export function createStdioAdapter<T extends Buffer | string>(port: {
  on(event: string, callback: (chunk: T) => void): void;
  write: (chunk: T) => void;
}): MessagePortStdio {
  const listeners = new Map<string, Set<MessagePortStdioEventCallback>>();
  let messageStr = "";

  const dispatch = (type: string, message: { data: string }) => {
    listeners.get(type)?.forEach((listener) => listener(message));
  };

  port.on("data", (chunk: T) => {
    if (typeof chunk === "string") {
      dispatch("message", { data: chunk });
      return;
    }

    const bufferStr = chunk.toString("utf-8");
    if (bufferStr.trim().length === 0) {
      return;
    }

    const lastChar = messageStr[messageStr.length - 1];
    const msgsSplit = messageStr.split("\n");
    const msgs = lastChar === "\n" ? msgsSplit : msgsSplit.slice(0, -1); // remove the last incomplete message
    messageStr = lastChar === "\n" ? "" : (msgsSplit.at(-1) ?? "");

    for (const msgStr of msgs.map((msg) => msg.trim()).filter(Boolean)) {
      dispatch("message", { data: msgStr });
    }
  });

  const adapter: MessagePortStdio = {
    on: (type: string, callback: MessagePortStdioEventCallback) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(callback);
    },

    postMessage: (data: T) => {
      port.write(data);
    },
  };

  return adapter;
}
