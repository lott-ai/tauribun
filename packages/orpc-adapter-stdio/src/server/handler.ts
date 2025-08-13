import type { Context } from "@orpc/server";
import type { StandardHandler } from "@orpc/server/standard";
import type { HandleStandardServerPeerMessageOptions } from "@orpc/server/standard-peer";
import { createServerPeerHandleRequestFn } from "@orpc/server/standard-peer";
import type { MaybeOptionalOptions } from "@orpc/shared";
import { resolveMaybeOptionalOptions } from "@orpc/shared";
import { ServerPeer } from "@orpc/standard-server-peer";

import type { SupportedStdio } from "../stdio";
import { onStdioClose, onStdioMessage, postStdioMessage } from "../stdio";

export class StdioHandler<T extends Context> {
  constructor(private readonly standardHandler: StandardHandler<T>) {}

  upgrade(
    stdio: SupportedStdio,
    ...rest: MaybeOptionalOptions<HandleStandardServerPeerMessageOptions<T>>
  ): void {
    const peer = new ServerPeer((message) => {
      return postStdioMessage(stdio, message);
    });

    onStdioMessage(stdio, async (message) => {
      await peer.message(
        message,
        createServerPeerHandleRequestFn(
          this.standardHandler,
          resolveMaybeOptionalOptions(rest)
        )
      );
    });

    onStdioClose(stdio, () => {
      peer.close();
    });
  }
}
