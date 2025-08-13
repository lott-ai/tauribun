export interface SupportedStdio {
  write: (chunk: string) => void;
  onMessage: (callback: (chunk: string) => void) => void;
  onClose?: (callback: () => void) => void;
}

export type SupportedStdioData = string | ArrayBufferLike | Uint8Array;

export function postStdioMessage(
  stdio: SupportedStdio,
  data: SupportedStdioData
): void {
  const message = chunkToString(data).trim();
  if (message.length === 0) return;

  stdio.write(`${message}\n`);
}

export function onStdioMessage(
  stdio: SupportedStdio,
  callback: (data: string) => void
): void {
  let partialMessage = ""; // partial message from previous chunk not containing a newline

  stdio.onMessage((chunk: SupportedStdioData) => {
    const bufferStr = chunkToString(chunk);
    if (bufferStr.trim().length === 0) return;

    // If the previous chunk did not contain a newline, we need to append it to the current chunk
    const messageStr = partialMessage + bufferStr;

    const lastChar = messageStr[messageStr.length - 1];
    const msgsSplit = messageStr.split("\n");
    const msgs = lastChar === "\n" ? msgsSplit : msgsSplit.slice(0, -1); // remove the last incomplete message
    partialMessage = lastChar === "\n" ? "" : (msgsSplit.at(-1) ?? "");

    for (const msgStr of msgs.map((msg) => msg.trim()).filter(Boolean)) {
      callback(msgStr);
    }
  });
}

function chunkToString(input: SupportedStdioData): string {
  if (typeof input === "string") return input;

  if (input instanceof SharedArrayBuffer) {
    return new TextDecoder().decode(new Uint8Array(input));
  }

  return new TextDecoder().decode(input);
}

export function onStdioClose(
  stdio: SupportedStdio,
  callback: () => void
): void {
  stdio.onClose?.(() => callback());
}
