import {
  type EditorStatusResponse,
  type HandshakeResponse,
  PROTOCOL_VERSION,
} from "../bridge/contracts";
import type { PluginClient } from "../bridge/pluginClient";
import { SessionCache } from "../bridge/sessionCache";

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
  let sessionId = sessions.get();
  let handshake: HandshakeResponse | null = null;

  if (!sessionId) {
    handshake = await client.handshake();
    if (!handshake.ok || !handshake.result) {
      throw new Error(handshake.error?.code ?? "PLUGIN_UNREACHABLE");
    }

    if (handshake.result.protocolVersion !== PROTOCOL_VERSION) {
      throw new Error("UNSUPPORTED_PROTOCOL");
    }

    sessionId = handshake.result.sessionId;
    sessions.set(sessionId);
  }

  const status = await client.getEditorStatus(sessionId);

  if (!status.ok || !status.result) {
    if (status.error?.code === "BAD_SESSION") {
      sessions.clear();
    }

    throw new Error(status.error?.code ?? "PLUGIN_UNREACHABLE");
  }

  const handshakeResult = handshake?.result ?? {
    sessionId,
    protocolVersion: PROTOCOL_VERSION,
    pluginVersion: "unknown",
  };

  return {
    connected: true,
    sessionId,
    protocolVersion: handshakeResult.protocolVersion,
    pluginVersion: handshakeResult.pluginVersion,
    status: status.result,
  };
}
