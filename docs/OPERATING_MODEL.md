# Repository Operating Model

## Objective

This repository exists to build an MCP integration for the S&box editor that is reliable enough for autonomous game development agents. The target usage pattern is a repeated agent loop:

1. Inspect the project
2. Analyze the scene or code
3. Modify scene or code
4. Compile
5. Run
6. Read logs and runtime state
7. Fix issues
8. Repeat

The first product target is a multiplayer tower defense prototype, but the platform should remain general-purpose for other S&box projects.

## Product Operating Principles

- Prioritize the autonomous loop before advanced genre-specific helpers.
- Favor stable engine-facing APIs over anything tied to editor widgets.
- Prefer general tool contracts first, then add tower-defense-specific enrichments.
- Design outputs for machine consumption first and human readability second.

## V1 Runtime Target

The V1 target is explicitly Windows-native:

- S&box editor and plugin run on Windows
- MCP server V1 runs on Windows as the canonical runtime
- real smoke tests for S&box integration are performed from Windows
- WSL is not a supported V1 execution mode

## Kanban Operating Rules

The shared delivery board for this repo is `mcp-sbox Delivery Board` in the `MCP-Sbox` Planka project.

Use the board as the execution source of truth:

- `Backlog`: approved user stories not yet committed to the sprint
- `Sprint 1`: committed stories for the active sprint
- `In Progress`: active implementation work
- `Review`: code or design review in progress
- `Test`: validation, verification, or bug confirmation in progress
- `Done`: accepted work that meets the definition of done

Board conventions:

- Name user stories as `US-### Short title`
- Write cards from the AI-agent or maintainer point of view
- Include acceptance criteria in every story description
- Keep one primary outcome per story
- Move cards as status changes; do not track status only in chat

## Git And Pull Request Rules

Use Git flow as part of the team operating model:

- `main` is the integration branch and should remain the clean baseline.
- Complete the initial repository commit on `main` before continuing feature delivery.
- Implement each story or tightly-related slice on its own branch.
- Prefer branch names such as `feature/us-001-handshake-editor-status` or `chore/dev-workflow`.
- Merge to `main` only through pull requests.
- Every pull request must be reviewed and challenged before merge.
- Code review is mandatory and should be findings-first.
- Validation is mandatory before merge; review alone is not sufficient.
- The board and the branch workflow must stay aligned.

Required card flow for branch-based delivery:

1. Move the card to `In Progress` when the feature branch becomes active.
2. Move the card to `Review` when the branch is ready for challenge.
3. Move the card to `Test` after review findings are resolved and validation is running.
4. Move the card to `Done` only after the PR is approved, merged, and the definition of done is satisfied.

Windows-native release rule:

- A PR that changes plugin/editor integration behavior must not be merged until Windows-native validation has been recorded.

## Role Charter

### Team Lead

Responsible for:

- turning requests into a current increment
- assigning the right specialist roles
- sequencing work and resolving trade-offs
- deciding when a slice is ready to implement

Standard output:

- objective
- active roles
- current increment
- risks
- next step

### Product Owner

Responsible for:

- defining the user outcome for the slice
- writing acceptance criteria
- deciding what is now, next, or later
- keeping the backlog focused on agent value

Standard questions:

- what workflow does this unlock?
- how will we know it works?
- can an agent consume the output reliably?
- is this core loop or later-stage enrichment?

### Architect

Responsible for:

- choosing the system boundary for each change
- protecting protocol stability
- defining extension points and capability gates
- isolating volatile S&box APIs behind compatibility layers

Standard decision framework:

- boundary placement
- failure mode
- versioning impact
- operational complexity
- testability
- future extensibility

### Project Manager

Responsible for:

- turning architecture into milestones
- sequencing dependencies
- pulling risky unknowns forward
- keeping the current slice small and testable

Standard milestone sequence for this repo:

1. Connectivity foundation
2. Scene manipulation
3. Component tools
4. Script and compile workflow
5. Game execution and logs
6. AI-assisted gameplay tooling

### Developer

Responsible for:

- implementing the smallest valuable vertical slice
- updating contracts before wiring behavior
- preserving layer boundaries
- keeping errors structured and explicit

Implementation rules:

- plugin owns direct editor and runtime operations
- MCP server owns schemas, routing, and formatting
- avoid transport-specific leakage into domain services
- avoid raw engine objects outside plugin services

### Test Engineer

Responsible for:

- deciding the minimum validation needed for each slice
- validating both happy path and high-value failure modes
- ensuring the autonomous loop remains reliable

Minimum coverage expectations:

- contract validation
- routing and formatter behavior
- integration checks for plugin <-> MCP communication
- compile and runtime observability checks for slices that change those paths

### Code Reviewer

Responsible for:

- finding correctness, regression, and maintainability risks
- checking protocol and schema consistency
- verifying tests match the risk of the change

Review output must start with findings, ordered by severity.

### DevOps

Responsible for:

- reproducible local setup
- CI and packaging foundations
- local-only security defaults
- logging and operational diagnostics

Operational defaults:

- bind services to `127.0.0.1`
- avoid remote execution
- separate plugin and server versioning
- document configuration and startup requirements
- document Windows-native setup first and treat any WSL workflow as out of scope for V1

## Working Agreements

### Source Of Truth

- The S&box plugin is the source of truth for scene, runtime, compile, and asset operations.
- The MCP server is the source of truth for tool registration, schemas, response shaping, and capability-aware routing.
- Shared contracts must be explicit and versioned.

### Change Order

For any non-trivial feature:

1. Define acceptance criteria.
2. Lock the architectural boundary.
3. Break into the smallest viable slice.
4. Create or confirm the feature branch.
5. Implement plugin-side capability.
6. Implement MCP-side mapping.
7. Review.
8. Validate.
9. Merge through PR.
10. Document operational impact.

### Definition Of Ready

A slice is ready when:

- there is one clear outcome
- the contract surface is identified
- the owner role is clear
- validation strategy exists
- the slice can be completed without inventing multiple unrelated systems

### Definition Of Done

A slice is done when:

- the behavior works end to end
- errors are typed and understandable by agents
- validation results are recorded
- review findings are addressed or tracked
- docs and operational notes are updated when behavior changed

## Initial Backlog

### Now

- handshake between MCP server and plugin
- capability discovery
- editor status
- scene listing and hierarchy reads
- basic scene object creation

### Next

- component add, list, and property mutation
- script read and write
- compile trigger and compile diagnostics
- run, stop, and log retrieval

### Later

- advanced scene analysis
- tower defense level helpers
- wave config generation
- balance and performance analysis
- playtest tooling

## First Sprint

The first sprint in this repo should produce one demonstrable loop:

1. Connect to the S&box plugin
2. Query scenes
3. Inspect a scene hierarchy
4. Create a scene object
5. Compile or refresh
6. Run the game
7. Read logs

Sprint exit criteria:

- agent can detect plugin availability
- at least one scene read command succeeds
- at least one mutation command succeeds
- compile or hotload state is observable
- runtime logs are queryable after run

Current Sprint 1 board scope:

1. `US-001 Handshake and editor status`
2. `US-002 Capability discovery and protocol envelopes`
3. `US-003 Project scenes and hierarchy inspection`
4. `US-004 Scene mutation foundation`
5. `US-005 Script I/O and compile diagnostics`
6. `US-006 Run game and retrieve logs`

## Decision Rules

- Choose stability over cleverness.
- Choose typed contracts over convenience.
- Choose vertical slices over framework buildup.
- Choose observable systems over hidden magic.
- Choose general foundations before domain-specific embellishments.

## Suggested Repo Growth

As implementation starts, add these areas:

- `sbox-mcp-plugin/` for the C# plugin
- `mcp-server/` for the MCP server
- `docs/` for protocol, roadmap, and contributor docs
- `.cursor/rules/` for persistent repo-specific agent guidance

## Related References

- `AGENTS.md`
- `.cursor/rules/repo-operating-model.mdc`
