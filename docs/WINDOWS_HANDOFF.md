# Windows Handoff

## Purpose

This document is the restart point for continuing `US-001` from a Windows-native environment.

Use it when reopening the project after cloning the repository on Windows.

## Current Branch

- `feature/us-001-handshake-editor-status`

## Current Story

- `US-001 Handshake and editor status`

Board state expectation:
- keep the card in `In Progress` until the real Windows-native smoke test is completed
- move to `Review` only after the live handshake/status validation is recorded

## What Is Already Done

Windows-only cleanup:
- repo guidance now declares Windows as the canonical V1 runtime
- WSL is no longer treated as a supported V1 execution mode
- story and sprint docs now require Windows-native validation

MCP server work:
- TypeScript package scaffolding exists in `mcp-server/`
- local HTTP plugin client exists
- typed bridge errors exist
- session cache now stores real handshake metadata
- `editor.status` retries once after `BAD_SESSION`
- automated tests cover transport, unreachable plugin, typed HTTP bridge errors, handshake flow, stale session retry, warm-session metadata reuse, and unsupported protocol

Plugin work:
- local bridge host exists
- request router exists
- session TTL exists
- local HTTP bridge server exists
- editor status provider exists as the current bridge-facing source of status data

## Validation Already Completed

From the current branch state, the `mcp-server` side has passed:

```bash
npm run typecheck
npm test
```

The plugin side still needs a real Windows-native smoke test inside or alongside the S&box runtime.

## Next Required Step

Run a real Windows-native smoke test for `US-001`.

Minimum acceptance check:

1. Start the Windows-hosted plugin bridge
2. Call `handshake`
3. Call `editor.get_status`
4. Verify a bad or stale session returns `BAD_SESSION`
5. Verify a protocol mismatch returns `UNSUPPORTED_PROTOCOL`
6. Verify stopped or unreachable plugin behavior maps to `PLUGIN_UNREACHABLE` from the MCP server side

## Files To Read First

- `AGENTS.md`
- `docs/OPERATING_MODEL.md`
- `docs/sprints/sprint-1.md`
- `docs/stories/US-001.md`
- `docs/protocol/us-001-handshake-editor-status.md`

Implementation files:
- `mcp-server/src/bridge/httpPluginClient.ts`
- `mcp-server/src/tools/editorStatus.ts`
- `mcp-server/src/tools/editorStatus.test.ts`
- `sbox-mcp-plugin/src/Bridge/LocalHttpBridgeServer.cs`
- `sbox-mcp-plugin/src/Bridge/BridgeRequestRouter.cs`
- `sbox-mcp-plugin/src/Bridge/LocalBridgeHost.cs`
- `sbox-mcp-plugin/src/Editor/EditorStatusProvider.cs`

## Suggested Windows Resume Flow

1. Clone the repo on Windows
2. Checkout `feature/us-001-handshake-editor-status`
3. Read the docs above
4. Install Node dependencies in `mcp-server`
5. Validate `mcp-server` again with `npm run typecheck` and `npm test`
6. Wire and launch the plugin bridge from the Windows S&box environment
7. Record the smoke test result in `docs/stories/US-001.md`
8. Only then prepare review/PR

## Important Constraint

Do not open the PR before the Windows-native smoke test is captured.
