# US-001 Protocol Notes

## Purpose

This document defines the smallest plugin bridge contract needed to support the first Sprint 1 story:

- `handshake`
- `editor.get_status`

The goal is to prove safe connectivity and editor usability before adding capability discovery or scene operations.

## Design Rules

- local-only transport
- JSON request/response messages
- exact protocol version match for `US-001`
- no capability negotiation yet
- no streaming yet

## Error Codes

- `PLUGIN_UNREACHABLE`: the MCP server cannot contact the local plugin
- `BAD_SESSION`: the cached session is missing, invalid, or stale
- `UNSUPPORTED_PROTOCOL`: the plugin is reachable but the protocol version is incompatible

## Session Rules

- `handshake` returns a plugin-process-scoped `sessionId`
- `editor.get_status` requires a valid `sessionId`
- the MCP server may retry once with a fresh handshake after `BAD_SESSION`
- `UNSUPPORTED_PROTOCOL` is not retryable without code or config changes

## Status Fields

The minimum editor status payload for `US-001` is:

- `editorRunning`
- `projectLoaded`
- `projectPath`
- `activeScenePath`
- `playMode`

These fields are sufficient to decide whether the agent should continue or stop before deeper actions.
