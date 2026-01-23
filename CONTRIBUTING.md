# Contributing to Tauribun

Thank you for your interest in contributing to Tauribun! This guide will help you get set up and understand the codebase.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Monorepo Commands](#monorepo-commands)
- [Development Workflow](#development-workflow)
- [Building](#building)
- [Submitting Changes](#submitting-changes)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Bun](https://bun.sh/) (v1.3.6 or later)
- [Rust](https://rustup.rs/) (v1.77.2 or later)
- Platform-specific dependencies for Tauri:
  - **macOS:** Xcode Command Line Tools
  - **Windows:** Microsoft Visual Studio C++ Build Tools
  - **Linux:** See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

## Development Setup

```bash
# Clone the repository
git clone https://github.com/lott-ai/tauribun.git
cd tauribun

# Install JavaScript/TypeScript dependencies
bun install
```

## Project Structure

```
tauribun/
├── examples/
│   └── tauri-app/              # Example Tauri desktop application
│       ├── src/                # Frontend React source
│       │   ├── App.tsx         # Main React component
│       │   ├── frontend.tsx    # React entry point
│       │   ├── index.html      # HTML entry point
│       │   └── components/     # UI components (shadcn/ui)
│       ├── src-bun/            # Bun sidecar source
│       │   ├── main.ts         # Sidecar entry point
│       │   └── router.ts       # oRPC router definitions
│       └── src-tauri/          # Tauri configuration & Rust
│           ├── src/            # Minimal Rust code
│           └── tauri.conf.json # Tauri configuration
│
├── packages/
│   └── tauri-plugin-tauribun/  # Tauri plugin for Bun sidecar management
│       ├── src/                # Plugin source
│
├── Cargo.toml                  # Rust workspace configuration
├── biome.json                  # Biome linter/formatter config
├── turbo.json                  # Turborepo configuration
└── package.json                # Root package.json (Bun workspaces)
```

## Monorepo Commands

This monorepo uses **Bun** for JavaScript/TypeScript package management and **Cargo** for Rust workspace management.

### JavaScript/TypeScript (Bun + Turborepo)

| Command | Description |
|---------|-------------|
| `bun install` | Install all dependencies |
| `bun update` | Update all dependencies to latest versions |
| `bun run dev` | Start development servers (via Turborepo) |
| `bun run build` | Build all packages for production |
| `bun run check` | Run TypeScript type checking across all packages |
| `bun run lint` | Lint all files with Biome and check Rust formatting |
| `bun run lint.fix` | Lint and auto-fix issues, format Rust code |

#### Adding Dependencies

```bash
# Add to root
bun add <package>

# Add to a specific workspace
bun add <package> --filter <workspace-name>

# Example: add a dependency to the example app
bun add lucide-react --filter tauri-app
```

### Rust (Cargo Workspace)

| Command | Description |
|---------|-------------|
| `cargo build` | Build all Rust crates in debug mode |
| `cargo build --release` | Build all Rust crates in release mode |
| `cargo check` | Check all Rust crates for errors (faster than build) |
| `cargo test` | Run tests for all Rust crates |
| `cargo clippy` | Run the Rust linter on all crates |
| `cargo fmt` | Format all Rust code |
| `cargo fmt --check` | Check Rust formatting without modifying files |
| `cargo update` | Update Cargo.lock with latest compatible versions |
| `cargo doc --open` | Generate and open documentation |

#### Building Specific Crates

```bash
# Build only the Tauri plugin
cargo build -p tauri-plugin-tauribun

# Build only the example app
cargo build -p tauribun

# Run clippy on a specific crate
cargo clippy -p tauri-plugin-tauribun
```

## Development Workflow

### Running the Example App

Start the development server with hot-reload:

```bash
# Run the example Tauri app in development mode
cd examples/tauri-app
bun run dev
```

Or use Turborepo from the root:

```bash
bun run dev
```

This runs the React frontend with HMR and Tauri with the Bun sidecar.

### Code Quality

Before submitting changes, ensure your code passes all checks:

```bash
# Lint and format TypeScript and Rust
bun run lint

# Type check TypeScript and Rust
bun run check

# Test TypeScript and Rust
bun run test
```

## Building

Build the production application:

```bash
cd examples/tauri-app
bun run build
```

This will:
1. Compile the Bun sidecar to a native executable
2. Build the React frontend (static bundle)
3. Bundle everything into a Tauri application

The output will be in `examples/tauri-app/src-tauri/target/release/`.

### Cross-Platform Builds

The sidecar is compiled for the current platform by default. The build script automatically detects:

- **macOS:** `bun-aarch64-apple-darwin` or `bun-x86_64-apple-darwin`
- **Windows:** `bun-x86_64-pc-windows-msvc.exe`
- **Linux:** `bun-x86_64-unknown-linux-gnu` or `bun-aarch64-unknown-linux-gnu`

## Submitting Changes

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run linting and type checking:
   ```bash
   bun run lint
   bun run check
   ```
5. Commit your changes (`git commit -m 'Add some amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Commit Guidelines

- Write clear, concise commit messages
- Reference issues where applicable
- Keep commits focused on a single change

Thank you for contributing!
