import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

import { HttpPluginClient } from "./httpPluginClient.js";
import { BridgeClientError } from "./errors.js";

test("posts handshake and parses bridge response", async () => {
  const server = createServer((req, res) => {
    assert.equal(req.method, "POST");
    assert.equal(req.url, "/bridge");

    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const payload = JSON.parse(body) as {
        method: string;
        params: { protocolVersion: string };
      };

      assert.equal(payload.method, "handshake");
      assert.equal(payload.params.protocolVersion, "1.0");

      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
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
        }),
      );
    });
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Expected an ephemeral TCP port.");
  }

  try {
    const client = new HttpPluginClient({
      bridgeUrl: `http://127.0.0.1:${address.port}/bridge`,
    });

    const response = await client.handshake();
    assert.equal(response.ok, true);
    assert.equal(response.result?.sessionId, "session-1");
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("maps unreachable transport to PLUGIN_UNREACHABLE", async () => {
  const client = new HttpPluginClient({
    bridgeUrl: "http://127.0.0.1:1/bridge",
    timeoutMs: 200,
  });

  await assert.rejects(
    () => client.handshake(),
    (error: unknown) =>
      error instanceof BridgeClientError &&
      error.code === "PLUGIN_UNREACHABLE",
  );
});

test("preserves typed bridge errors from non-200 responses", async () => {
  const server = createServer((_req, res) => {
    res.writeHead(409, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        error: {
          code: "UNSUPPORTED_PROTOCOL",
          message: "Protocol version is not supported.",
          data: {
            supportedProtocolVersion: "1.0",
            receivedProtocolVersion: "2.0",
          },
        },
      }),
    );
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Expected an ephemeral TCP port.");
  }

  try {
    const client = new HttpPluginClient({
      bridgeUrl: `http://127.0.0.1:${address.port}/bridge`,
    });

    await assert.rejects(
      () => client.handshake(),
      (error: unknown) =>
        error instanceof BridgeClientError &&
        error.code === "UNSUPPORTED_PROTOCOL",
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
