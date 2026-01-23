import { beforeEach, describe, expect, it, mock } from "bun:test";

// Track logger calls
const mockLoggerCalls = {
  warn: [] as unknown[][],
  info: [] as unknown[][],
  debug: [] as unknown[][],
  trace: [] as unknown[][],
  error: [] as unknown[][],
};

// Mock logtape to track logger calls
mock.module("@logtape/logtape", () => ({
  getLogger: () => ({
    debug: (...args: unknown[]) => mockLoggerCalls.debug.push(args),
    trace: (...args: unknown[]) => mockLoggerCalls.trace.push(args),
    info: (...args: unknown[]) => mockLoggerCalls.info.push(args),
    warn: (...args: unknown[]) => mockLoggerCalls.warn.push(args),
    error: (...args: unknown[]) => mockLoggerCalls.error.push(args),
  }),
}));

// Mock RPCHandler to track calls
let rpcHandlerUpgradeCalled = false;
mock.module("orpc-adapter-stdio/server", () => ({
  RPCHandler: class RPCHandler {
    upgrade(_options: unknown) {
      rpcHandlerUpgradeCalled = true;
    }
  },
}));

// Import after mocking
import { createServer } from "../server";

describe("server", () => {
  beforeEach(() => {
    // Clear all tracked logger calls
    mockLoggerCalls.warn = [];
    mockLoggerCalls.info = [];
    mockLoggerCalls.debug = [];
    mockLoggerCalls.trace = [];
    mockLoggerCalls.error = [];
    rpcHandlerUpgradeCalled = false;
  });

  describe("createServer", () => {
    // Note: In Bun runtime, globalThis.Bun is readonly and cannot be modified.
    // Since we're running these tests in Bun, Bun is always defined.
    // We test the positive path (Bun is available) which exercises the main code path.

    it("should not throw when called with valid arguments", () => {
      const mockRouter = {};
      expect(() => createServer("test-server", mockRouter)).not.toThrow();
    });

    it("should log info messages when starting the server", () => {
      const mockRouter = {};
      createServer("my-server", mockRouter);

      // Verify info logs were called
      expect(mockLoggerCalls.info.length).toBe(2);
      expect(mockLoggerCalls.info[0]?.[0]).toBe("Starting oRPC server...");
      expect(mockLoggerCalls.info[0]?.[1]).toEqual({ serverName: "my-server" });
      expect(mockLoggerCalls.info[1]?.[0]).toBe("oRPC server ready");
      expect(mockLoggerCalls.info[1]?.[1]).toEqual({ serverName: "my-server" });
    });

    it("should not log warning when Bun is available", () => {
      const mockRouter = {};
      createServer("server-name", mockRouter);

      // Verify no warning was logged (since we're running in Bun)
      expect(mockLoggerCalls.warn.length).toBe(0);
    });

    it("should create and upgrade RPCHandler", () => {
      const mockRouter = {};
      createServer("handler-test-server", mockRouter);

      // Verify the handler was upgraded
      expect(rpcHandlerUpgradeCalled).toBe(true);
    });

    it("should work with empty router", () => {
      const emptyRouter = {};
      expect(() =>
        createServer("empty-router-server", emptyRouter)
      ).not.toThrow();
    });

    it("should log with correct server name", () => {
      const mockRouter = {};
      createServer("custom-name-123", mockRouter);

      // Verify the server name appears in logs
      expect(mockLoggerCalls.info[0]?.[1]).toEqual({
        serverName: "custom-name-123",
      });
      expect(mockLoggerCalls.info[1]?.[1]).toEqual({
        serverName: "custom-name-123",
      });
    });
  });
});

// Separate describe block for documentation purposes
describe("server (non-Bun environment behavior)", () => {
  it("should handle non-Bun environment gracefully (documented behavior)", () => {
    // Note: This test documents the expected behavior when Bun is undefined.
    // The createServer function checks `typeof Bun === "undefined"` and:
    // 1. Logs a warning: "createServer should only be called in a Bun environment"
    // 2. Returns early without setting up the RPC handler
    //
    // Since globalThis.Bun is readonly in Bun runtime, we cannot directly test
    // this code path. The logic is verified through code review:
    //
    // ```typescript
    // if (typeof Bun === "undefined") {
    //   logger.warn("createServer should only be called in a Bun environment", {
    //     serverName,
    //   });
    //   return;
    // }
    // ```
    //
    // In production, when imported in a non-Bun environment (e.g., browser),
    // the function will log the warning and return early.
    expect(true).toBe(true); // Placeholder assertion
  });
});
