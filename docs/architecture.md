# Pluto — Architecture

## Architectural Invariant

Keep the **Shared Agent Core** completely separate from **Runtime Adapters** and **User Interfaces**.

- **Shared Core (Planned Phases 1–4):** Owns task lifecycle state, context budgeting, planning, bounded tool-calling loop, policy evaluation, and result/diff summarization against runtime-agnostic interfaces.
- **Adapters (Planned Phases 1–8):**
  - _CLI Runtime:_ Terminal session/command parsing, local filesystem workspace, local command runner, OS user config, local task persistence.
  - _Test Runtime:_ Deterministic fake workspace, mocked `LLMProvider`, and policy/budget assertions.
  - _Cloud Runtime (Later):_ Control-plane API, PostgreSQL task store, BullMQ/Redis queue, isolated Docker worker containers, SSE event stream, React dashboard.

## Current Workspace Layout (Phase 0 Complete)

```text
Pluto/
├── .github/workflows/
│   └── ci.yml              # GitHub Actions CI (format:check, lint, typecheck, test)
├── docs/
│   └── decisions/          # Architecture Decision Records (ADRs)
├── packages/
│   ├── shared/             # @pluto/shared — PlutoError, isPlutoError, pino redacting logger
│   └── config/             # @pluto/config — Zod-validated env config loader
├── eslint.config.mjs       # Strict TypeScript flat ESLint config
├── package.json            # Private monorepo root scripts & dev toolchain (pnpm)
├── pnpm-workspace.yaml     # Workspace package globs (apps/*, packages/*)
├── tsconfig.base.json      # Shared strict ESM compiler configuration
├── tsconfig.json           # Root TypeScript project references
└── vitest.config.ts        # Workspace unit/integration test configuration
```

_Note: Next packages (`@pluto/workspace`, `@pluto/llm`, `apps/cli`, `@pluto/agent-core`, etc.) will be created incrementally in Phases 1–4. Turborepo is deferred until multiple packages benefit from task caching (see ADR 0001)._
