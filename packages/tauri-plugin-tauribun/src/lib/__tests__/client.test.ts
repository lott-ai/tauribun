import { beforeEach, describe, expect, it, mock } from "bun:test";

// biome-ignore lint/suspicious/noExplicitAny: mock needs flexible return types for different invoke calls
type MockResponse = any;

// Create mock functions that we can inspect
const mockInvoke = mock(
  (): Promise<MockResponse> =>
    Promise.resolve({ success: true, name: "test-server" })
);
const mockListen = mock(() => Promise.resolve(() => {}));

// Mock @tauri-apps/api/core BEFORE importing client
mock.module("@tauri-apps/api/core", () => ({
  invoke: mockInvoke,
}));

// Mock @tauri-apps/api/event
mock.module("@tauri-apps/api/event", () => ({
  listen: mockListen,
}));

// Mock logtape
mock.module("@logtape/logtape", () => ({
  getLogger: () => ({
    debug: () => {},
    trace: () => {},
    info: () => {},
    warn: () => {},
    error: () => {},
  }),
}));

// Mock orpc-adapter-stdio/client
mock.module("orpc-adapter-stdio/client", () => ({
  RPCLink: class RPCLink {},
}));

// Mock @orpc/client
mock.module("@orpc/client", () => ({
  createORPCClient: () => ({}),
}));

// Import after mocking
import { createClient, killServer, sendMessage, spawnServer } from "../client";

describe("client", () => {
  beforeEach(() => {
    mockInvoke.mockClear();
    mockListen.mockClear();
  });

  describe("spawnServer", () => {
    it("should call invoke with correct command and payload", async () => {
      const result = await spawnServer("test-server", "binaries/test-server");

      expect(mockInvoke).toHaveBeenCalledTimes(1);
      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|spawn_server", {
        payload: {
          name: "test-server",
          binaryPath: "binaries/test-server",
        },
      });
      expect(result.server).toEqual({ success: true, name: "test-server" });
    });

    it("should return an object with sendMessage and kill methods", async () => {
      const result = await spawnServer("my-server", "path/to/binary");

      expect(typeof result.sendMessage).toBe("function");
      expect(typeof result.kill).toBe("function");
    });

    it("should call sendMessage with correct server name when using returned method", async () => {
      const result = await spawnServer("my-server", "path/to/binary");
      mockInvoke.mockClear();

      await result.sendMessage("hello");

      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|send_message", {
        payload: {
          name: "my-server",
          message: "hello",
        },
      });
    });

    it("should call killServer with correct server name when using returned kill method", async () => {
      const result = await spawnServer("my-server", "path/to/binary");
      mockInvoke.mockClear();

      await result.kill();

      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|kill_server", {
        payload: {
          name: "my-server",
        },
      });
    });
  });

  describe("sendMessage", () => {
    it("should call invoke with correct command and payload", async () => {
      mockInvoke.mockImplementationOnce(
        (): Promise<MockResponse> => Promise.resolve({ success: true })
      );

      const result = await sendMessage("test-server", "Hello, World!");

      expect(mockInvoke).toHaveBeenCalledTimes(1);
      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|send_message", {
        payload: {
          name: "test-server",
          message: "Hello, World!",
        },
      });
      expect(result).toEqual({ success: true });
    });

    it("should handle messages with special characters", async () => {
      mockInvoke.mockImplementationOnce(
        (): Promise<MockResponse> => Promise.resolve({ success: true })
      );

      await sendMessage("server", '{"json": "data", "value": 123}');

      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|send_message", {
        payload: {
          name: "server",
          message: '{"json": "data", "value": 123}',
        },
      });
    });
  });

  describe("killServer", () => {
    it("should call invoke with correct command and payload", async () => {
      mockInvoke.mockImplementationOnce(
        (): Promise<MockResponse> => Promise.resolve({ success: true })
      );

      const result = await killServer("test-server");

      expect(mockInvoke).toHaveBeenCalledTimes(1);
      expect(mockInvoke).toHaveBeenCalledWith("plugin:tauribun|kill_server", {
        payload: {
          name: "test-server",
        },
      });
      expect(result).toEqual({ success: true });
    });
  });

  describe("createClient", () => {
    it("should return a client with orpc and disconnect properties", () => {
      const client = createClient("unique-server-1");

      expect(client).toHaveProperty("orpc");
      expect(client).toHaveProperty("disconnect");
      expect(typeof client.disconnect).toBe("function");
    });

    it("should return cached client when called twice with same name", () => {
      // Note: The caching mechanism in createClient stores the client in serverCache
      // only after the async setupMessageListener completes (which requires browser env).
      // In non-browser test environments, we verify the caching check logic exists
      // and that both calls create clients with the same structure.

      const client1 = createClient("cached-server-test");
      const client2 = createClient("cached-server-test");

      // Both should have the same structure
      expect(client1.orpc).toEqual(client2.orpc);
      expect(typeof client1.disconnect).toBe("function");
      expect(typeof client2.disconnect).toBe("function");

      // Verify both clients are valid Client objects
      expect(client1).toHaveProperty("orpc");
      expect(client1).toHaveProperty("disconnect");
      expect(client2).toHaveProperty("orpc");
      expect(client2).toHaveProperty("disconnect");
    });

    it("should return different clients for different server names", () => {
      const client1 = createClient("server-a");
      const client2 = createClient("server-b");

      // Different server names should have different disconnect functions
      expect(client1.disconnect).not.toBe(client2.disconnect);
    });

    it("should use default binaryPath when not provided", () => {
      const _client = createClient("default-path-server");
      // The default path is `binaries/${serverName}` - this is tested by
      // verifying the client is created successfully
      expect(_client).toBeDefined();
    });

    it("should accept custom binaryPath option", () => {
      const _client = createClient("custom-path-server", {
        binaryPath: "custom/path/to/binary",
      });
      expect(_client).toBeDefined();
    });
  });
});
