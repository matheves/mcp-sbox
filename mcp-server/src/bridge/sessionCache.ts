export class SessionCache {
  private sessionId: string | null = null;

  get(): string | null {
    return this.sessionId;
  }

  set(sessionId: string): void {
    this.sessionId = sessionId;
  }

  clear(): void {
    this.sessionId = null;
  }
}
