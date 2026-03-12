import type {
  BridgeError,
  EditorStatusRequest,
  EditorStatusResponse,
  HandshakeRequest,
  HandshakeResponse,
} from "./contracts.js";
import { BridgeClientError } from "./errors.js";
import type { PluginClient } from "./pluginClient.js";
import { PROTOCOL_VERSION } from "./contracts.js";
import { createRequestId } from "./requestId.js";

export interface HttpPluginClientOptions {
  bridgeUrl?: string;
  clientName?: string;
  clientVersion?: string;
  timeoutMs?: number;
}

// Windows-native V1 default:
// the MCP server talks to the local S&box plugin bridge over localhost.
export class HttpPluginClient implements PluginClient {
  private readonly bridgeUrl: string;
  private readonly clientName: string;
  private readonly clientVersion: string;
  private readonly timeoutMs: number;

  constructor(options: HttpPluginClientOptions = {}) {
    this.bridgeUrl = options.bridgeUrl ?? "http://127.0.0.1:7199/bridge";
    this.clientName = options.clientName ?? "mcp-sbox-server";
    this.clientVersion = options.clientVersion ?? "0.1.0";
    this.timeoutMs = options.timeoutMs ?? 2000;
  }

  async handshake(request?: HandshakeRequest): Promise<HandshakeResponse> {
    return this.post<HandshakeResponse>(
      request ?? {
        requestId: createRequestId(),
        method: "handshake",
        params: {
          clientName: this.clientName,
          clientVersion: this.clientVersion,
          protocolVersion: PROTOCOL_VERSION,
        },
      },
    );
  }

  async getEditorStatus(sessionId: string): Promise<EditorStatusResponse> {
    const request: EditorStatusRequest = {
      requestId: createRequestId(),
      method: "editor.get_status",
      params: { sessionId },
    };

    return this.post<EditorStatusResponse>(request);
  }

  private async post<TResponse>(payload: object): Promise<TResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.bridgeUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const bridgeError = await tryReadBridgeError(response);
        if (bridgeError) {
          throw new BridgeClientError(
            bridgeError.code,
            bridgeError.message,
            bridgeError.data,
          );
        }

        throw new BridgeClientError(
          "PLUGIN_UNREACHABLE",
          `Plugin bridge returned HTTP ${response.status}.`,
        );
      }

      return (await response.json()) as TResponse;
    } catch (error) {
      if (error instanceof BridgeClientError) {
        throw error;
      }

      throw new BridgeClientError(
        "PLUGIN_UNREACHABLE",
        "S&box plugin is not reachable.",
        {
          cause:
            error instanceof Error
              ? error.message
              : "Unknown transport failure",
        },
      );
    } finally {
      clearTimeout(timeout);
    }
  }
}

async function tryReadBridgeError(
  response: Response,
): Promise<BridgeError | null> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  const payload = (await response.json()) as { error?: BridgeError };
  return payload.error ?? null;
}
