import type { HandshakeResult } from "./contracts.js";

export class SessionCache {
  private handshake: HandshakeResult | null = null;

  get(): HandshakeResult | null {
    return this.handshake;
  }

  set(handshake: HandshakeResult): void {
    this.handshake = handshake;
  }

  clear(): void {
    this.handshake = null;
  }
}
