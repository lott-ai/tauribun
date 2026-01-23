/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { configure, getConsoleSink } from "@logtape/logtape";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";

// Configure LogTape for the frontend
await configure({
  sinks: {
    console: getConsoleSink(),
  },
  loggers: [
    // Meta logger
    {
      category: ["logtape", "meta"],
      lowestLevel: "error",
      sinks: ["console"],
    },
    // Library logs from tauri-plugin-tauribun (client-side)
    {
      category: ["tauri-plugin-tauribun"],
      lowestLevel: "trace",
      sinks: ["console"],
    },
  ],
});

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.hot) {
  // With hot module reloading, `import.meta.hot.data` is persisted.
  import.meta.hot.data.root ??= createRoot(elem);
  const root = import.meta.hot.data.root;
  root.render(app);
} else {
  // The hot module reloading API is not available in production.
  createRoot(elem).render(app);
}
