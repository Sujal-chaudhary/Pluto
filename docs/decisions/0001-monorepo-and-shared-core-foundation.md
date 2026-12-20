# ADR 0001: pnpm Workspace Monorepo and Runtime-Independent Shared Core

- **Status:** Accepted
- **Date:** 2026-12-17
- **Phase:** Phase 0 (Milestone 0.1)

## Context

Pluto begins as a local terminal CLI coding agent (Phases 0–4) and later evolves into a cloud coding-agent platform with asynchronous workers and isolated workspaces (Phases 5–9). We need a repository and compiler foundation that enforces hard boundaries between the core agent engine and runtime adapters while teaching production TypeScript monorepo architecture from the start.

## Decisions

1. **Runtime-Independent Shared Core:** The agent engine will depend strictly on abstract TypeScript contracts (`LLMProvider`, `ToolRegistry`, `Workspace`, `CommandExecutor`, `ApprovalService`, `EventSink`, `TaskStore`, `InstructionProvider`, `SkillRegistry`). Terminal UI and local OS adapters belong in CLI packages; HTTP, queue, database, and container logic belong in cloud apps.
2. **Custom Orchestration + Official Provider SDKs:** We will implement the execution loop, state machine, tool validation, policy checks, context budgeting, and verification ourselves, using official LLM provider SDKs solely inside adapter implementations behind `LLMProvider`.
3. **Incremental `pnpm` Workspace Monorepo (No Turborepo Yet):** Use `pnpm` workspaces (`apps/*`, `packages/*`) with `"private": true` on root and internal packages. Create packages only when a concrete milestone requires them (starting with `@pluto/shared`), avoiding empty placeholder packages. Defer Turborepo (`turbo.json`) until build/test caching across multiple packages provides measurable value.
4. **Strict Native ESM TypeScript 6.0 on Node 22 LTS:** Standardize on `"type": "module"`, `"moduleResolution": "NodeNext"`, `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `verbatimModuleSyntax: true`, `composite: true`, `@types/node@^22` aligned to Node 22 LTS, and `typescript@^6.0.3` so `tsc -b` and `typescript-eslint@8.x` share a single unified compiler.

## Consequences

- **Positive:** Enforces strict package dependency boundaries (`pnpm` prevents undeclared cross-package imports), eliminates Phase 5 migration churn, and builds transferable monorepo skills early. Turborepo can be dropped on top of `pnpm-workspace.yaml` later with zero folder restructuring.
- **Trade-offs:** Adding a new package requires a small `package.json`, `tsconfig.json`, and a reference entry in root `tsconfig.json`.
