export const PROTOCOL_VERSION = "1.0";

export type BridgeErrorCode =
  | "PLUGIN_UNREACHABLE"
  | "BAD_SESSION"
  | "UNSUPPORTED_PROTOCOL";

export interface HandshakeRequest {
  requestId: string;
  method: "handshake";
  params: {
    clientName: string;
    clientVersion: string;
    protocolVersion: typeof PROTOCOL_VERSION;
  };
}

export interface HandshakeResponse {
  requestId: string;
  ok: boolean;
  result?: HandshakeResult;
  error?: BridgeError;
}

export interface EditorStatusRequest {
  requestId: string;
  method: "editor.get_status";
  params: {
    sessionId: string;
  };
}

export interface EditorStatusResponse {
  requestId: string;
  ok: boolean;
  result?: EditorStatusResult;
  error?: BridgeError;
}

export interface HandshakeResult {
  sessionId: string;
  protocolVersion: string;
  pluginVersion: string;
  editor: {
    name: string;
    version: string;
  };
}

export interface EditorStatusResult {
  editorRunning: boolean;
  projectLoaded: boolean;
  projectPath: string | null;
  activeScenePath: string | null;
  playMode: string;
}

export interface BridgeError {
  code: BridgeErrorCode;
  message: string;
  data?: Record<string, unknown>;
}
