/** biome-ignore-all lint/suspicious/noExplicitAny: we need to use any for the client */

import { getLogger } from "@logtape/logtape";
import { createORPCClient } from "@orpc/client";
import type { AnyRouter, RouterClient } from "@orpc/server";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { RPCLink } from "orpc-adapter-stdio/client";

import type {
  CreateClientOptions,
  KillServerRequest,
  KillServerResponse,
  SendMessageRequest,
  SendMessageResponse,
  SpawnServerRequest,
  SpawnServerResponse,
} from "./types";

const logger = getLogger(["tauri-plugin-tauribun", "client"]);

// ============================================================================
// Helper to detect browser environment
// ============================================================================

const isBrowser = typeof globalThis !== "undefined" && "document" in globalThis;

// ============================================================================
// Plugin Commands (Low-level API)
// ============================================================================

/**
 * Spawns a new sidecar server
 */
export async function spawnServer(name: string, binaryPath: string) {
  const server = await invoke<SpawnServerResponse>(
    "plugin:tauribun|spawn_server",
    {
      payload: { name, binaryPath } as SpawnServerRequest,
    }
  );

  return {
    server,

    sendMessage: async (message: string) => {
      return await sendMessage(name, message);
    },

    kill: async () => {
      return await killServer(name);
    },
  };
}

/**
 * Sends a message to a sidecar's stdin
 */
export async function sendMessage(
  name: string,
  message: string
): Promise<SendMessageResponse> {
  return await invoke<SendMessageResponse>("plugin:tauribun|send_message", {
    payload: { name, message } as SendMessageRequest,
  });
}

/**
 * Kills a sidecar server
 */
export async function killServer(name: string): Promise<KillServerResponse> {
  return await invoke<KillServerResponse>("plugin:tauribun|kill_server", {
    payload: { name } as KillServerRequest,
  });
}

// ============================================================================
// Client API (for Frontend/WebView)
// ============================================================================

// Cache for active server connections
const serverCache = new Map<
  string,
  {
    unlisten: UnlistenFn;
    client: any;
  }
>();

export interface Client<T extends AnyRouter> {
  orpc: RouterClient<T>;
  disconnect: () => Promise<void>;
}

/**
 * Creates an oRPC client connected to a Bun sidecar
 *
 * @param serverName - The name/identifier for the server
 * @param options - Configuration options
 * @returns A typed oRPC client
 *
 * @example
 * ```typescript
 * import { createClient } from 'tauri-plugin-tauribun';
 * import type { Router } from './router';
 *
 * const client = createClient<Router>('my-server');
 * const result = await client.ping({ message: 'Hello!' });
 * ```
 */
export function createClient<T extends AnyRouter>(
  serverName: string,
  options: CreateClientOptions = {}
): Client<T> {
  const cached = serverCache.get(serverName);
  if (cached) {
    logger.debug("Client already cached", { serverName });
    return cached.client as Client<T>;
  }

  const binaryPath = options.binaryPath ?? `binaries/${serverName}`;

  logger.trace("Creating new client", { serverName, binaryPath });

  // Message callbacks registered by the RPC link
  const messageCallbacks: ((message: string) => void)[] = [];
  let unlistenFn: UnlistenFn | null = null;
  let isSpawning = false;
  let spawnPromise: Promise<void> | null = null;

  // Reference to the client, set after creation
  let clientRef: Client<T> | null = null;

  // Function to set up the event listener for server messages
  const setupMessageListener = async () => {
    if (unlistenFn) return; // Already listening

    unlistenFn = await listen<string>(
      `tauribun://${serverName}/message`,
      (event) => {
        const message = event.payload;
        logger.trace("Received message", { serverName, message });
        // Forward to all registered callbacks
        // Add newline since the library expects newline-terminated messages
        // (Rust's lines() iterator strips the trailing newline)
        for (const callback of messageCallbacks) {
          callback(`${message}\n`);
        }
      }
    );

    // Update cache with the unlisten function now that it's available
    if (clientRef && unlistenFn) {
      serverCache.set(serverName, {
        unlisten: unlistenFn,
        client: clientRef,
      });
    }
  };

  // Function to ensure server is spawned
  const ensureSpawned = async () => {
    if (isSpawning && spawnPromise) {
      await spawnPromise;
      return;
    }

    if (serverCache.has(serverName)) {
      return;
    }

    logger.trace("Spawning server", { serverName, binaryPath });

    isSpawning = true;
    spawnPromise = (async () => {
      try {
        // Spawn the sidecar
        await spawnServer(serverName, binaryPath);

        // Listen for messages from the sidecar
        await setupMessageListener();
      } catch (error) {
        // Check if server already exists (common during hot reload)
        // If so, just reconnect to the existing server
        const errorMessage = String(error);
        if (errorMessage.includes("already exists")) {
          logger.info("Server already running, reconnecting...", {
            serverName,
          });
          await setupMessageListener();
          return;
        }

        isSpawning = false;
        spawnPromise = null;
        throw error;
      }
    })();

    await spawnPromise;
  };

  // Create the RPC link
  const link = new RPCLink({
    stdio: {
      onMessage: (callback) => {
        messageCallbacks.push(callback);

        // Start spawning if not already (only in browser environment)
        if (isBrowser) {
          ensureSpawned().catch((err) => {
            logger.error("Failed to spawn server", { serverName, error: err });
          });
        }
      },
      write: async (message) => {
        if (!isBrowser) return;

        logger.trace("Sending message", { serverName, message });

        try {
          // Ensure server is spawned before sending
          await ensureSpawned();

          // Send message via plugin command
          await sendMessage(serverName, message);
        } catch (error) {
          logger.error("Failed to send message", { serverName, error });
        }
      },
    },
  });

  const orpc = createORPCClient(link) as any as RouterClient<T>;
  clientRef = {
    orpc,
    disconnect: async () => {
      await disconnectClient(serverName);
    },
  };

  return clientRef;
}

/**
 * Disconnects and cleans up a client connection
 */
async function disconnectClient(serverName: string): Promise<void> {
  const cached = serverCache.get(serverName);
  if (cached) {
    cached.unlisten();
    serverCache.delete(serverName);
    await killServer(serverName);
  }
}
