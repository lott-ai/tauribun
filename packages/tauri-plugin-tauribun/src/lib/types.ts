import type { AnyRouter, RouterClient } from "@orpc/server";

// ============================================================================
// Plugin Command Types
// ============================================================================

export interface SpawnServerRequest {
  name: string;
  binaryPath: string;
}

export interface SpawnServerResponse {
  success: boolean;
  name: string;
}

export interface SendMessageRequest {
  name: string;
  message: string;
}

export interface SendMessageResponse {
  success: boolean;
}

export interface KillServerRequest {
  name: string;
}

export interface KillServerResponse {
  success: boolean;
}

// ============================================================================
// Client Options
// ============================================================================

/**
 * Options for creating a client
 */
export interface CreateClientOptions {
  /** Path to the sidecar binary (relative to app resources) */
  binaryPath?: string;
}

// ============================================================================
// Re-export types that users might need
// ============================================================================

export type { AnyRouter, RouterClient };
