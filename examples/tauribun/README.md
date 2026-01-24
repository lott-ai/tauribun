<p align="center">
  <img src="../../public/assets/tauribun-example.png" alt="tauribun example" height="600" />
</p>

<h1 align="center">Tauribun Example App</h1>

This example demonstrates how to integrate `tauri-plugin-tauribun` to enable communication between a React frontend and a Bun backend in a Tauri desktop application.

## Prerequisites

- [Bun](https://bun.sh) v1.3.6 or later
- [Rust](https://www.rust-lang.org/tools/install) (for Tauri)
- Platform-specific dependencies for [Tauri](https://v2.tauri.app/start/prerequisites/)

## Running the Example

### Install Dependencies

From the **repository root**, install all dependencies:

```bash
bun install
```

### Development Mode

Start the Tauri app with hot-reload for both frontend and backend:

```bash
bun run dev
```

This runs `tauri dev` which starts:
- The React frontend dev server at `http://localhost:3000`
- The Bun backend server managed by the Tauri plugin
- The Tauri native window

### Individual Development Scripts

You can also run the frontend and backend separately:

```bash
# Run frontend only with hot-reload
bun run dev.frontend

# Build backend with watch mode
bun run dev.backend
```

### Production Build

Build the complete Tauri application:

```bash
bun run build
```

## Key Integration Files

### Frontend

#### [src/APITester.tsx](./src/APITester.tsx)

The main React component demonstrating how to communicate with the Bun backend:

```tsx
import { createClient } from "tauri-plugin-tauribun";
import type { Router } from "src-bun/router";

// Create a typed client that connects to the named Bun server
const client = createClient<Router>("bun-server");
const orpc = createTanstackQueryUtils(client.orpc);
```

Key features:
- Uses `createClient` from `tauri-plugin-tauribun` to create a typed RPC client
- Imports the `Router` type from the backend for full type-safety
- Integrates with TanStack Query via `@orpc/tanstack-query` for data fetching

### Backend (Bun)

#### [src-bun/main.ts](./src-bun/main.ts)

The Bun server entry point that creates the server instance:

```ts
import { createServer } from "tauri-plugin-tauribun";
import { router } from "./router";

createServer("bun-server", router);
```

Key features:
- Uses `createServer` from `tauri-plugin-tauribun` to register the server
- The server name (`"bun-server"`) must match the client name in the frontend
- Passes the oRPC router to handle incoming requests

#### [src-bun/router.ts](./src-bun/router.ts)

Defines the API procedures using [oRPC](https://orpc.unnoq.com/):

```ts
import { os } from "@orpc/server";

export const router = {
  ping: os
    .route({ method: "POST", path: "/ping" })
    .input(z.object({ message: z.string() }))
    .handler(async ({ input }) => `Pong! ${input.message}`),

  exec: os
    .route({ method: "POST", path: "/exec" })
    .input(z.object({ command: z.string(), args: z.array(z.string()) }))
    .handler(async ({ input }) => {
      // Execute shell commands using Bun's $ shell
      return await $`${input.command} ${input.args.join(" ")}`.text();
    }),
};

export type Router = typeof router;
```

Key features:
- Defines type-safe procedures with Zod validation
- Exports the `Router` type for frontend type inference
- Has full access to Bun APIs (shell, file system, etc.)

### Tauri Integration

#### [src-tauri/src/lib.rs](./src-tauri/src/lib.rs)

Registers the tauribun plugin with Tauri:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_tauribun::init())
    // ...
```

#### [src-tauri/capabilities/default.json](./src-tauri/capabilities/default.json)

Include the plugin capabilities to allow spawning the Bun server:

```json
{
  "permissions": [
    "tauribun:default"
  ]
}
```

#### [src-tauri/tauri.conf.json](./src-tauri/tauri.conf.json)

Compile the Bun backend to an executable binary and include it in your Tauri config:

```json
{
  "build": {
    "additionalWatchFolders": ["binaries"],
    "beforeDevCommand": "bun build --compile --watch ./src-bun/main.ts",
    "beforeBuildCommand": "bun build --compile ./src-bun/main.ts",
    "frontendDist": "../dist",
    "devUrl": "http://localhost:3000"
  },
  "bundle": {
    "externalBin": ["binaries/bun-server"]
  }
}
```

You can also extract the Bun build command to a script (see [scripts/build.ts](./scripts/build.ts)) and setup [turbo.json](./turbo.json) to build the frontend and backend together.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Tauri Window                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │              React Frontend (src/)                │  │
│  │                                                   │  │
│  │  createClient<Router>("bun-server")               │  │
│  │         │                                         │  │
│  └─────────┼─────────────────────────────────────────┘  │
│            │ IPC via tauri-plugin-tauribun              │
│  ┌─────────▼─────────────────────────────────────────┐  │
│  │              Bun Backend (src-bun/)               │  │
│  │                                                   │  │
│  │  createServer("bun-server", router)               │  │
│  │                                                   │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

The plugin handles:
- Spawning the Bun server as a sidecar process
- Message passing between frontend and backend via Tauri IPC
- Type-safe RPC communication using oRPC

---

<p align="center">
  Created by <a href="https://github.com/lott-ai">ShipWorthy</a> ⛵️
</p>