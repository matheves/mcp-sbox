import test from "node:test";
import assert from "node:assert/strict";

import { BridgeClientError } from "../bridge/errors.js";
import type { PluginClient } from "../bridge/pluginClient.js";
import { SessionCache } from "../bridge/sessionCache.js";
import { getEditorStatus } from "./editorStatus.js";

test("handshakes and returns editor status", async () => {
  let handshakeCalls = 0;
  let statusCalls = 0;

  const client: PluginClient = {
    async handshake() {
      handshakeCalls += 1;
      return {
        requestId: "r1",
        ok: true,
        result: {
          sessionId: "session-1",
          protocolVersion: "1.0",
          pluginVersion: "0.1.0",
          editor: {
            name: "sbox",
            version: "unknown",
          },
        },
      };
    },
    async getEditorStatus(sessionId: string) {
      statusCalls += 1;
      assert.equal(sessionId, "session-1");
      return {
        requestId: "r2",
        ok: true,
        result: {
          editorRunning: true,
          projectLoaded: true,
          projectPath: "/tmp/project",
          activeScenePath: "/tmp/project/scenes/main.scene",
          playMode: "stopped",
        },
      };
    },
  };

  const result = await getEditorStatus(client, new SessionCache());

  assert.equal(handshakeCalls, 1);
  assert.equal(statusCalls, 1);
  assert.equal(result.connected, true);
  assert.equal(result.sessionId, "session-1");
  assert.equal(result.status.projectLoaded, true);
});

test("re-handshakes when session is stale", async () => {
  let handshakeCalls = 0;
  let statusCalls = 0;

  const client: PluginClient = {
    async handshake() {
      handshakeCalls += 1;
      return {
        requestId: `h-${handshakeCalls}`,
        ok: true,
        result: {
          sessionId: `session-${handshakeCalls}`,
          protocolVersion: "1.0",
          pluginVersion: "0.1.0",
          editor: {
            name: "sbox",
            version: "unknown",
          },
        },
      };
    },
    async getEditorStatus(sessionId: string) {
      statusCalls += 1;

      if (statusCalls === 1) {
        assert.equal(sessionId, "stale-session");
        return {
          requestId: "bad-session",
          ok: false,
          error: {
            code: "BAD_SESSION",
            message: "Session is invalid or expired.",
          },
        };
      }

      assert.equal(sessionId, "session-1");
      return {
        requestId: "status-ok",
        ok: true,
        result: {
          editorRunning: true,
          projectLoaded: false,
          projectPath: null,
          activeScenePath: null,
          playMode: "stopped",
        },
      };
    },
  };

  const sessions = new SessionCache();
  sessions.set({
    sessionId: "stale-session",
    protocolVersion: "1.0",
    pluginVersion: "0.0.9",
    editor: {
      name: "sbox",
      version: "unknown",
    },
  });

  const result = await getEditorStatus(client, sessions);

  assert.equal(handshakeCalls, 1);
  assert.equal(statusCalls, 2);
  assert.equal(result.sessionId, "session-1");
});

test("reuses cached handshake metadata on warm session", async () => {
  let handshakeCalls = 0;

  const client: PluginClient = {
    async handshake() {
      handshakeCalls += 1;
      throw new Error("handshake should not be called");
    },
    async getEditorStatus(sessionId: string) {
      assert.equal(sessionId, "session-7");
      return {
        requestId: "r2",
        ok: true,
        result: {
          editorRunning: true,
          projectLoaded: true,
          projectPath: "/tmp/project",
          activeScenePath: "/tmp/project/scenes/main.scene",
          playMode: "stopped",
        },
      };
    },
  };

  const sessions = new SessionCache();
  sessions.set({
    sessionId: "session-7",
    protocolVersion: "1.0",
    pluginVersion: "0.2.0",
    editor: {
      name: "sbox",
      version: "1.2.3",
    },
  });

  const result = await getEditorStatus(client, sessions);

  assert.equal(handshakeCalls, 0);
  assert.equal(result.sessionId, "session-7");
  assert.equal(result.pluginVersion, "0.2.0");
  assert.equal(result.protocolVersion, "1.0");
});

test("fails fast on unsupported protocol", async () => {
  const client: PluginClient = {
    async handshake() {
      return {
        requestId: "r1",
        ok: true,
        result: {
          sessionId: "session-1",
          protocolVersion: "2.0",
          pluginVersion: "0.1.0",
          editor: {
            name: "sbox",
            version: "unknown",
          },
        },
      };
    },
    async getEditorStatus() {
      throw new Error("should not be called");
    },
  };

  await assert.rejects(
    () => getEditorStatus(client, new SessionCache()),
    (error: unknown) => isBridgeClientError(error, "UNSUPPORTED_PROTOCOL"),
  );
});

function isBridgeClientError(
  error: unknown,
  code: BridgeClientError["code"],
): error is BridgeClientError {
  return error instanceof BridgeClientError && error.code === code;
}
