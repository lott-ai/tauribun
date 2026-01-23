<p align="center">
  <img src="public/assets/tauribun.png" alt="tauribun logo" width="128" height="128" />
</p>

<h1 align="center">Tauribun</h1>

<p align="center">
  <strong>Build lightweight, blazing-fast desktop apps with Tauri + Bun</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#how-it-works">How It Works</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#faq">FAQ</a>
</p>

---

## What is Tauribun?

Tauribun is a Tauri plugin and template for building **Tauri desktop applications** with **Bun** running as a sidecar. If you love how light and fast Tauri is, but prefer writing backend logic in TypeScript instead of Rust, this is for you.

Tauribun connects your frontend to your Bun backend via **oRPC over stdio**, giving you full-stack TypeScript with native performance.

## Features

- 🚀 **Native performance** — Bun compiles to a single executable
- 📦 **Tiny bundle size** — Tauri's minimal footprint + Bun's efficient runtime
- 🔒 **Type safety** — End-to-end TypeScript with oRPC
- 🎨 **Full-stack TypeScript** — No context switching between languages
- ⚡ **Fast startup** — ~10ms sidecar startup time
- 🔌 **Simple integration** — Tauri plugin handles sidecar lifecycle

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                     Tauri Application                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐     ┌─────────────────────────┐   │
│  │   React Frontend    │◄───►│   Bun Sidecar Binary    │   │
│  │   (Webview)         │     │   (TypeScript backend)  │   │
│  │                     │     │                         │   │
│  │   • React UI        │     │   • oRPC Router         │   │
│  │   • TanStack Query  │     │   • Business Logic      │   │
│  │   • shadcn/ui       │     │   • File System Access  │   │
│  │                     │     │   • Native APIs         │   │
│  └─────────────────────┘     └─────────────────────────┘   │
│            │                           │                    │
│            └───────── stdio ───────────┘                    │
│                   (oRPC messages)                           │
└─────────────────────────────────────────────────────────────┘
```

**The communication flow:**

1. Frontend uses TanStack Query to call oRPC procedures
2. oRPC serializes the call and sends it via Tauri's shell plugin to the sidecar's stdin
3. Bun sidecar processes the request and writes the response to stdout
4. Frontend receives the response and updates the UI

This architecture keeps your Rust code minimal (just the Tauri plugin) while allowing you to write all your business logic in TypeScript.

## Installation

### Prerequisites

- [Bun](https://bun.sh/) (v1.3.6 or later)
- [Rust](https://rustup.rs/) (v1.77.2 or later)
- Platform-specific dependencies for Tauri: [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/lott-ai/tauribun.git
cd tauribun

# Install dependencies
bun install

# Run the example app
bun run dev
```

### Adding to an Existing Tauri Project

Install the plugin:

```bash
# Add the Rust plugin to your Tauri app
cargo add tauri-plugin-tauribun

# Add the TypeScript package
bun add tauri-plugin-tauribun
```

Register the plugin in your Tauri app (`src-tauri/src/lib.rs`):

```rust
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_tauribun::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

## Usage

### Defining Backend Procedures

Create your oRPC router in your Bun sidecar (`src-bun/router.ts`):

```typescript
import { os } from "@orpc/server";
import * as z from "zod";

export const router = {
  greet: os
    .route({
      method: "POST",
      path: "/greet",
      summary: "Greet the user",
    })
    .input(z.object({ name: z.string() }))
    .output(z.object({ greeting: z.string() }))
    .handler(async ({ input }) => {
      return { greeting: `Hello, ${input.name}!` };
    }),
    
  // Add more procedures here
  getSystemInfo: os
    .route({
      method: "GET",
      path: "/system-info",
    })
    .output(z.object({ 
      platform: z.string(),
      arch: z.string(),
    }))
    .handler(async () => {
      return { 
        platform: process.platform,
        arch: process.arch,
      };
    }),
};
```

### Calling from the Frontend

Use TanStack Query with oRPC for type-safe calls:

```tsx
import { useMutation, useQuery } from "@tanstack/react-query";
import { orpc } from "./orpc-client";

function App() {
  // Query example
  const { data: systemInfo } = useQuery(
    orpc.getSystemInfo.queryOptions()
  );

  // Mutation example
  const { mutate: greet } = useMutation(
    orpc.greet.mutationOptions({
      onSuccess: (data) => console.log(data.greeting),
    })
  );

  return (
    <div>
      <p>Platform: {systemInfo?.platform}</p>
      <button onClick={() => greet({ name: "World" })}>
        Say Hello
      </button>
    </div>
  );
}
```

## FAQ

### Why Bun as a Sidecar?

Bun can compile TypeScript directly to a single executable binary. This means:

- No Node.js runtime needed on the user's machine
- Fast startup time (~10ms)
- Small binary size (~50MB)
- Full access to Bun's APIs (file system, SQLite, HTTP, etc.)

### Why oRPC over stdio?

Tauri's sidecar communication is limited to stdio. Tauribun uses [orpc-adapter-stdio](https://github.com/lott-ai/orpc-adapter-stdio) to adapt messages for [oRPC](https://github.com/unnoq/orpc), providing end-to-end type safety between your frontend and backend.

### What can I do in the Bun sidecar?

Anything you can do in Node.js/Bun:

- File system operations
- SQLite database (Bun has built-in SQLite)
- HTTP requests to external APIs
- Spawn child processes
- Access environment variables
- And more...

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details on:

- Setting up the development environment
- Understanding the project structure
- Running tests and linting
- Submitting pull requests

## License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Created by <a href="https://github.com/lott-ai">ShipWorthy</a> ⛵️
</p>
