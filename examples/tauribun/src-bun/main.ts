import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { getFileSink } from "@logtape/file";
import {
  configure,
  getConsoleSink,
  getLogger,
  type Sink,
} from "@logtape/logtape";
import { createServer } from "tauri-plugin-tauribun";

import { router } from "./router";

const isDevelopment = process.env.NODE_ENV !== "production";

// Get the appropriate sink based on environment
function getLogSink(): Sink {
  if (isDevelopment) {
    return getConsoleSink();
  }

  // In production, log to ~/.tauribun/bun-server.log
  const logDir = join(homedir(), ".tauribun");
  if (!existsSync(logDir)) {
    mkdirSync(logDir, { recursive: true });
  }

  return getFileSink(join(logDir, "bun-server.log"));
}

// Configure LogTape with appropriate sink for the environment
await configure({
  sinks: {
    main: getLogSink(),
  },
  loggers: [
    // Meta logger
    {
      category: ["logtape", "meta"],
      lowestLevel: "error",
      sinks: ["main"],
    },
    // Application logs
    {
      category: ["bun-server"],
      lowestLevel: "debug",
      sinks: ["main"],
    },
    {
      category: ["router"],
      lowestLevel: "debug",
      sinks: ["main"],
    },
    // Library logs from tauri-plugin-tauribun
    {
      category: ["tauri-plugin-tauribun"],
      lowestLevel: "trace",
      sinks: ["main"],
    },
  ],
});

// Export logger for use in other modules
const logger = getLogger(["bun-server"]);

createServer("bun-server", router);

logger.info`Bun server started`;
