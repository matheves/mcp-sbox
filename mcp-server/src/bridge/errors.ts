import type { BridgeErrorCode } from "./contracts.js";

export class BridgeClientError extends Error {
  readonly code: BridgeErrorCode;
  readonly data?: Record<string, unknown>;

  constructor(
    code: BridgeErrorCode,
    message: string,
    data?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "BridgeClientError";
    this.code = code;
    this.data = data;
  }
}
