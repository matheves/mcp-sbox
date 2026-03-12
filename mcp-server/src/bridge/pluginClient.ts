import type {
  EditorStatusResponse,
  HandshakeRequest,
  HandshakeResponse,
} from "./contracts.js";

export interface PluginClient {
  handshake(request?: HandshakeRequest): Promise<HandshakeResponse>;
  getEditorStatus(sessionId: string): Promise<EditorStatusResponse>;
}
