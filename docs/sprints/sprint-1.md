# Sprint 1

## Sprint Goal

Prove the first autonomous S&box MCP loop foundation:

`connect -> inspect basic editor state -> inspect scene context -> mutate minimally -> compile -> run -> read logs`

The sprint is successful once an agent can safely determine whether the local plugin is reachable and the editor is usable, then continue into the first read/write workflow with machine-readable responses.

Sprint runtime assumption:
- Sprint 1 validation is Windows-native.
- The canonical smoke-test path is a Windows-hosted S&box plugin plus a Windows-hosted MCP server.

## Active Scope

Committed stories:

1. `US-001 Handshake and editor status`
2. `US-002 Capability discovery and protocol envelopes`
3. `US-003 Project scenes and hierarchy inspection`
4. `US-004 Scene mutation foundation`
5. `US-005 Script I/O and compile diagnostics`
6. `US-006 Run game and retrieve logs`

## Current Story

`US-001 Handshake and editor status`

Objective:
- prove local plugin reachability
- expose machine-readable editor state
- establish session handling for future requests

Active roles:
- `mcp-product-owner`
- `mcp-architect`
- `mcp-project-manager`
- `mcp-developer`
- `mcp-test-engineer`

## Working Sequence

1. Lock the user outcome and acceptance criteria.
2. Lock the smallest plugin/server boundary.
3. Create the feature branch for the active story.
4. Write the request/response contracts.
5. Scaffold the plugin-side bridge and session model.
6. Scaffold the MCP-side client, session cache, and tool.
7. Add validation and smoke-check expectations.
8. Move the story through `Review`, `Test`, and `Done` via PR.

## Story Order

Execution order for Sprint 1:

1. `US-001` must land first.
2. `US-002` can begin once handshake and session assumptions are stable.
3. `US-003` depends on the connectivity foundation from `US-001`.
4. `US-004` depends on `US-003`.
5. `US-005` and `US-006` can progress after the core bridge shape is stable.

## Exit Criteria

- `US-001` returns a stable machine-readable success payload.
- `US-001` returns typed failure states for unreachable plugin, bad session, and unsupported protocol.
- The plugin/server split remains narrow and local-only.
- The repo contains the first protocol contracts and implementation scaffolding.
- Windows-native smoke validation is recorded before the story leaves the sprint validation flow.
