<p align="center">
  <img src="https://raw.githubusercontent.com/lott-ai/tauribun/main/public/assets/tauribun.png" alt="tauribun logo" width="128" height="128" />
</p>

<h1 align="center">tauri-plugin-tauribun</h1>

<p align="center">
  <strong>Build lightweight, blazing-fast desktop apps with Tauri + Bun</strong>
</p>

## Installation

```bash
# Add the Rust plugin to your Tauri app
cargo add tauri-plugin-tauribun

# Add the TypeScript package
bun add tauri-plugin-tauribun
```

### Rust

Register the plugin in your `lib.rs`:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_tauribun::init())
```

### Capabilities

Add the plugin permissions to your capabilities file:

```json
{
  "permissions": [
    "tauribun:default"
  ]
}
```

### Tauri config

Compile your Bun backend to an executable binary and add it to your Tauri config (`src-tauri/tauri.conf.json`):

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
    "externalBin": ["binaries/my-server"]
  }
}
```

With Bun 1.5 or later, use `bun compile --trim` in `beforeBuildCommand` instead of `bun build --compile` for a sidecar that is about half the size and starts faster. Both features are [experimental](https://bun.com/docs/compiler/size), so test the compiled binary before you ship it.

## Usage

### Server (Bun Sidecar)

Define your RPC procedures and call `createServer()` to start the server:

```ts
// src-bun/main.ts (sidecar entry point)
import { createServer } from 'tauri-plugin-tauribun';
import { os } from "@orpc/server";
import * as z from "zod";

const router = {
  ping: os
    .route({
      method: "POST",
      path: "/",
      summary: "Ping-pong",
    })
    .input(z.object({ message: z.string() }))
    .output(z.object({ message: z.string() }))
    .handler(async ({ input }) => {
      console.log("Received:", input.message);
      return { message: "Pong!" };
    }),
};

createServer('my-server', router);

export type Router = typeof router;
```

### Client (Frontend)

Use `createClient()` to spawn and connect to the Bun server:

```tsx
import { useMutation } from '@tanstack/react-query';
import { createTanstackQueryUtils } from '@orpc/tanstack-query';
import { createClient } from 'tauri-plugin-tauribun';
import type { Router } from './server';

// Create a typed client that spawns and connects to the Bun server
const client = createClient<Router>('my-server');

// Create utils to use with Tanstack Query
const tanstackQueryUtils = createTanstackQueryUtils(client.orpc);

function PingButton() {
  const { mutate } = useMutation(
    tanstackQueryUtils.ping.mutationOptions({
      onSuccess: (data) => console.log(data.message),
    })
  );

  return (
    <button onClick={() => mutate({ message: "Hello!" })}>
      Ping
    </button>
  );
}
```

### Direct Client Usage

For non-React Query usage:

```ts
import { createClient } from 'tauri-plugin-tauribun';
import type { Router } from './server';

const client = createClient<Router>('my-server');

const response = await client.ping({ message: "Hello, world!" });
console.log(response.message); // "Pong!"
```

## API Reference

### `createServer(name, router)`

Creates an oRPC server in the Bun sidecar.

- `name`: Identifier for the server (used for logging)
- `router`: oRPC router object with your procedures

### `createClient<T>(name, options?)`

Creates an oRPC client connected to a sidecar.

- `name`: Server name to connect to
- `options.binaryPath`: Path to sidecar binary (default: `"binaries/{name}"`)

## Architecture

```
Frontend (WebView)
    └─> createClient('my-server')
        └─> Tauri Plugin (Rust)
            └─> Spawn/manage sidecar process
                └─> Bun Sidecar running createServer('my-server', router)
```

Communication happens via stdio using oRPC's stdio adapter.

## License

MIT

## Contributing

Contributions are welcome! Please see the [CONTRIBUTING.md](https://github.com/lott-ai/tauribun/blob/main/CONTRIBUTING.md) file for details.

## Credits

- [Tauri](https://tauri.app)
- [Bun](https://bun.sh)