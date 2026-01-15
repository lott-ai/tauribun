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
  <a href="#getting-started">Getting Started</a> •
  <a href="#project-structure">Project Structure</a> •
  <a href="#development">Development</a> •
  <a href="#building">Building</a>
</p>

---

## What is Tauribun?

Tauribun is a template for building **Tauri desktop applications** running **Bun** as a sidecar. If you love how light and fast Tauri is, but prefer writing backend logic in TypeScript instead of Rust, this template is for you.

Tauribun connects your frontend to your Bun backend via **oRPC over stdio**, giving you:

- 🚀 **Native performance** — Bun compiles to a single executable
- 📦 **Tiny bundle size** — Tauri's minimal footprint + Bun's efficient runtime
- 🔒 **Type safety** — End-to-end TypeScript with oRPC
- 🎨 **Full-stack TypeScript** — No context switching between languages

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                     Tauri Application                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐     ┌─────────────────────────┐   │
│  │   Next.js Frontend  │◄───►│   Bun Sidecar Binary    │   │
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

This architecture keeps your Rust code minimal (just the Tauri shell) while allowing you to write all your business logic in TypeScript.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (v1.3.5 or later)
- [Rust](https://rustup.rs/) (for Tauri compilation)
- Platform-specific dependencies for Tauri:
  - **macOS:** Xcode Command Line Tools
  - **Windows:** Microsoft Visual Studio C++ Build Tools
  - **Linux:** See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

### Installation

```bash
# Clone the repository
git clone https://github.com/shipworthy/tauribun.git
cd tauribun

# Install dependencies
bun install
```

## Project Structure

```
tauribun/
├── apps/
│   ├── desktop/              # Tauri desktop application
│   │   ├── src/              # Sidecar TypeScript source
│   │   │   └── main.ts       # Sidecar entry point
│   │   ├── scripts/          # Build scripts
│   │   │   └── build.ts      # Compiles Bun sidecar
│   │   └── src-tauri/        # Tauri configuration & Rust
│   │       ├── binaries/     # Compiled sidecar binaries
│   │       ├── src/          # Minimal Rust code
│   │       └── tauri.conf.json
│   │
│   └── frontend/             # Next.js frontend
│       └── src/
│           ├── app/          # Next.js app router
│           ├── components/   # React components
│           ├── lib/          # Utilities (oRPC client)
│           └── styles/       # Global styles
│
├── packages/
│   ├── design-system/        # Shared UI components (shadcn/ui)
│   ├── orpc/                 # oRPC router, client, and server
│   │   ├── router.ts         # Define your RPC procedures here
│   │   ├── client.ts         # Frontend oRPC client
│   │   └── server.ts         # Sidecar oRPC server
│   └── tsconfig/             # Shared TypeScript configurations
│
├── biome.json                # Biome linter/formatter config
├── turbo.json                # Turborepo configuration
└── package.json              # Root package.json
```

## Development

Start the development server with hot-reload:

```bash
bun run dev
```

This runs both the Next.js frontend (port 3000) and Tauri with the sidecar. Changes to the sidecar source files will trigger a rebuild.

### Adding RPC Procedures

Define your backend procedures in `packages/orpc/src/router.ts`:

```typescript
import { os } from "@orpc/server";
import * as z from "zod";

export const router = {
  // Add your procedures here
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
};
```

Then call them from your frontend:

```typescript
const { mutate } = useMutation(
  orpc.greet.mutationOptions({
    onSuccess: (data) => console.log(data.greeting),
  })
);

mutate({ name: "World" });
```

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server with hot-reload |
| `bun run build` | Build for production |
| `bun run typecheck` | Run TypeScript type checking |
| `bun run lint` | Lint with Biome |
| `bun run lint.fix` | Lint and auto-fix issues |

## Building

Build the production application:

```bash
bun run build
```

This will:
1. Compile the Bun sidecar to a native executable
2. Build the Next.js frontend (static export)
3. Bundle everything into a Tauri application

The output will be in `apps/desktop/src-tauri/target/release/`.

### Cross-Platform Builds

The sidecar is compiled for the current platform by default. The build script automatically detects:

- **macOS:** `bun-aarch64-apple-darwin` or `bun-x86_64-apple-darwin`
- **Windows:** `bun-x86_64-pc-windows-msvc.exe`
- **Linux:** `bun-x86_64-unknown-linux-gnu` or `bun-aarch64-unknown-linux-gnu`

## FAQ

### Why Bun as a Sidecar?

Bun can compile TypeScript directly to a single executable binary. This means:

- No Node.js runtime needed on the user's machine
- Fast startup time (~10ms)
- Small binary size (~50MB)
- Full access to Bun's APIs (file system, SQLite, HTTP, etc.)

### Why oRPC over stdio?

Using stdio for IPC (inter-process communication) is:

- **Fast** — No network overhead, direct pipe communication
- **Secure** — No open ports, no network attack surface
- **Simple** — Works on all platforms without configuration
- **Type-safe** — oRPC provides end-to-end TypeScript types

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Created by <a href="https://github.com/shipworthy">ShipWorthy</a> ⛵️
</p>
