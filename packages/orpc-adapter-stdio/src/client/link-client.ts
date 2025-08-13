import type { ClientContext, ClientOptions } from "@orpc/client";
import type { StandardLinkClient } from "@orpc/client/standard";
import type {
  StandardLazyResponse,
  StandardRequest,
} from "@orpc/standard-server";
import { ClientPeer } from "@orpc/standard-server-peer";

import type { SupportedStdio } from "../stdio";
import { onStdioClose, onStdioMessage, postStdioMessage } from "../stdio";

export interface LinkStdioClientOptions {
  stdio: SupportedStdio;
}

export class LinkStdioClient<T extends ClientContext>
  implements StandardLinkClient<T>
{
  private readonly peer: ClientPeer;

  constructor(options: LinkStdioClientOptions) {
    this.peer = new ClientPeer((message) => {
      return postStdioMessage(options.stdio, message);
    });

    onStdioMessage(options.stdio, async (message) => {
      await this.peer.message(message);
    });

    onStdioClose(options.stdio, () => {
      this.peer.close();
    });
  }

  async call(
    request: StandardRequest,
    _options: ClientOptions<T>,
    _path: readonly string[],
    _input: unknown
  ): Promise<StandardLazyResponse> {
    const response = await this.peer.request(request);
    return { ...response, body: () => Promise.resolve(response.body) };
  }
}
