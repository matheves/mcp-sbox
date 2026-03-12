import {
  type EditorStatusResult,
  type HandshakeResult,
  PROTOCOL_VERSION,
} from "../bridge/contracts.js";
import { BridgeClientError } from "../bridge/errors.js";
import type { PluginClient } from "../bridge/pluginClient.js";
import { SessionCache } from "../bridge/sessionCache.js";

export interface EditorStatusToolResult {
  connected: boolean;
  sessionId: string;
  protocolVersion: string;
  pluginVersion: string;
  status: {
    editorRunning: boolean;
    projectLoaded: boolean;
    projectPath: string | null;
    activeScenePath: string | null;
    playMode: string;
  };
}

/// Minimal US-001 tool flow:
/// 1. Ensure a valid session exists.
/// 2. Query plugin editor status.
/// 3. Return a stable machine-readable payload.
export async function getEditorStatus(
  client: PluginClient,
  sessions: SessionCache,
): Promise<EditorStatusToolResult> {
  let handshakeResult = sessions.get();
  let sessionId = handshakeResult?.sessionId ?? null;

  if (!handshakeResult || !sessionId) {
    handshakeResult = await establishSession(client, sessions);
    sessionId = handshakeResult.sessionId;
  }

  let status: EditorStatusResult;

  try {
    status = await fetchStatus(client, sessionId);
  } catch (error) {
    if (isBridgeError(error, "BAD_SESSION")) {
      sessions.clear();
      handshakeResult = await establishSession(client, sessions);
      status = await fetchStatus(client, handshakeResult.sessionId);
    } else {
      throw error;
    }
  }

  return {
    connected: true,
    sessionId: handshakeResult.sessionId,
    protocolVersion: handshakeResult.protocolVersion,
    pluginVersion: handshakeResult.pluginVersion,
    status,
  };
}

async function establishSession(
  client: PluginClient,
  sessions: SessionCache,
): Promise<HandshakeResult> {
  const handshake = await client.handshake();

  if (!handshake.ok || !handshake.result) {
    throw new BridgeClientError(
      handshake.error?.code ?? "PLUGIN_UNREACHABLE",
      handshake.error?.message ?? "Handshake failed.",
      handshake.error?.data,
    );
  }

  if (handshake.result.protocolVersion !== PROTOCOL_VERSION) {
    throw new BridgeClientError(
      "UNSUPPORTED_PROTOCOL",
      "Protocol version is not supported.",
      {
        supportedProtocolVersion: PROTOCOL_VERSION,
        receivedProtocolVersion: handshake.result.protocolVersion,
      },
    );
  }

  sessions.set(handshake.result);
  return handshake.result;
}

async function fetchStatus(
  client: PluginClient,
  sessionId: string,
): Promise<EditorStatusResult> {
  const status = await client.getEditorStatus(sessionId);

  if (!status.ok || !status.result) {
    throw new BridgeClientError(
      status.error?.code ?? "PLUGIN_UNREACHABLE",
      status.error?.message ?? "Editor status request failed.",
      status.error?.data,
    );
  }

  return status.result;
}

function isBridgeError(
  error: unknown,
  code: BridgeClientError["code"],
): error is BridgeClientError {
  return error instanceof BridgeClientError && error.code === code;
}
