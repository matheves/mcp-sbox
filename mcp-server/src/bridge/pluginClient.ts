import type {
  EditorStatusResponse,
  HandshakeResponse,
} from "./contracts";

/// Placeholder client for US-001 scaffolding.
/// The real implementation should speak to the local S&box plugin bridge over
/// a localhost transport chosen during implementation.
export interface PluginClient {
  handshake(): Promise<HandshakeResponse>;
  getEditorStatus(sessionId: string): Promise<EditorStatusResponse>;
}
