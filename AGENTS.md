# mcp-sbox Agent Operating Model

## Mission

Build a stable MCP foundation for S&box that lets AI agents inspect projects, modify scenes and scripts, compile, run, read logs, and iterate on gameplay systems with minimal human intervention.

This repository is greenfield. Favor small end-to-end slices over broad scaffolding.

## Team Roles

Use these roles during planning and execution:

- `mcp-team-lead`: coordinates the team, picks the current increment, and resolves trade-offs
- `mcp-product-owner`: defines user value, acceptance criteria, and scope
- `mcp-architect`: owns boundaries, protocol design, and compatibility strategy
- `mcp-project-manager`: breaks work into milestones and tracks dependencies
- `mcp-developer`: implements the chosen slice
- `mcp-test-engineer`: validates the slice and defines regression coverage
- `mcp-code-reviewer`: reviews changes with a findings-first mindset
- `mcp-devops`: owns local setup, CI, packaging, and operational safety

## Repository Defaults

- Windows is the canonical V1 runtime and development target for the S&box loop.
- The S&box editor and plugin are expected to run on Windows.
- The MCP server is expected to run on Windows for V1 validation and smoke tests.
- WSL is not a supported V1 execution mode for this repository.
- The S&box plugin is the authority for editor and runtime operations.
- The MCP server is a thin, schema-driven layer that exposes agent-friendly tools.
- Prefer local-only APIs and structured JSON contracts.
- Avoid editor UI automation unless there is no stable engine-facing API.
- Isolate changing S&box APIs behind compatibility services in the plugin.

## Kanban Source Of Truth

- The shared planning board is `mcp-sbox Delivery Board` in the `MCP-Sbox` Planka project.
- All agent roles should treat Planka as the source of truth for backlog, sprint scope, and work status.
- New backlog items should be created as `US-###` user stories unless the work is clearly technical maintenance.
- Work should move through `Backlog -> Sprint 1 -> In Progress -> Review -> Test -> Done`.
- Sprint planning should happen on the board first, then in code and docs.

## Git And PR Workflow

- `main` is the protected integration branch and should stay deployable.
- The repository baseline should be committed on `main` before feature work continues.
- Every story or meaningful technical slice should be implemented on a dedicated branch.
- Branch names should be task-oriented, for example `feature/us-001-handshake-editor-status`.
- No feature work should be merged directly into `main`.
- Each branch should be merged through a pull request.
- Every pull request must be reviewed and challenged before merge, with `mcp-code-reviewer` acting as the default review role.
- Validation should run before merge, with `mcp-test-engineer` providing the acceptance check.
- The board should reflect the PR lifecycle: implementation in `In Progress`, review in `Review`, validation in `Test`, then merge and move to `Done`.

## Standard Delivery Flow

Every meaningful change should follow this order:

1. Product defines the user-facing outcome and acceptance criteria.
2. Architecture defines the boundary, contract, and risks.
3. Project management reduces the work to the smallest vertical slice.
4. Development implements the slice.
5. Test defines and runs validation.
6. Code review checks correctness, regressions, and missing coverage.
7. DevOps documents or automates setup, packaging, and operational concerns.

Windows-native validation rule:

- A story that touches the S&box integration is not ready for final validation until it has been exercised from a Windows-native runtime path.

## Default Vertical Slice

When in doubt, work toward this first proof point:

1. Plugin handshake and health check
2. `project.list_scenes`
3. `scene.get_hierarchy`
4. `scene.create_gameobject`
5. `component.add`
6. `script.read`
7. `script.write`
8. `code.compile_project`
9. `game.run`
10. `debug.get_console_logs`

This is the minimum slice that proves the autonomous loop:

`inspect -> modify -> compile -> run -> observe -> iterate`

## Role Handoff Contract

Every handoff should include:

- objective
- constraints
- definition of done
- artifacts produced
- open risks
- next owner

## Definition Of Ready

Work is ready for implementation when:

- the user outcome is explicit
- acceptance criteria are observable
- the owning boundary is clear
- dependencies are known
- the increment is small enough to validate quickly

## Definition Of Done

Work is done only when:

- behavior works end to end
- outputs are structured for agent consumption
- error cases are explicit and machine-readable
- validation is recorded
- review findings are addressed or consciously accepted
- operational implications are documented

## Files To Consult

- `docs/OPERATING_MODEL.md`: detailed execution model for this repo
- `.cursor/rules/repo-operating-model.mdc`: always-on agent guidance
