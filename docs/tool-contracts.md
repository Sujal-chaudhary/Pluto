# Pluto — Tool Contracts & Execution Lifecycle

- **Status:** Planned (Phases 1–3). No agent tools or task state machine are implemented yet in Phase 0.

## Planned Tool Contract Requirements (Phase 1–3)

Every tool registered in `ToolRegistry` will require:

- Unique `name` and human-readable `description`
- Strict Zod `inputSchema` and typed result contract
- Explicit risk level (`"low" | "medium" | "high"`)
- Workspace boundary validation, execution timeout, and output-character cap
- Structured audit event emission and unit tests (including failure/traversal cases)

## Planned Task Lifecycle State Machine (Phase 2–4)

`CREATED -> INITIALIZING -> INSPECTING -> PLANNING -> [AWAITING_APPROVAL] -> EXECUTING <-> VERIFYING -> COMPLETED`
_(with terminal transitions from any active state to `FAILED`, `CANCELLED`, or `TIMED_OUT`)._
