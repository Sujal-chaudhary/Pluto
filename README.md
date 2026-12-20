# Pluto
[![CI](https://github.com/Sujal-chaudhary/Pluto/actions/workflows/ci.yml/badge.svg)](https://github.com/Sujal-chaudhary/Pluto/actions/workflows/ci.yml)

✦ Pluto  AI coding agent , An intelligent coding companion that thinks, builds, learns and executes.

Current Status:-

Stage: Phase 0 — Engineering Foundation Complete.

 Phase 0: pnpm monorepo, strict TypeScript 6.0, ESLint, Prettier, Vitest, CI, @pluto/shared (typed errors + secret-redacting logger), @pluto/config (Zod env validation)

 Phase 1: Repository-aware CLI (agent inspect, interactive Q&A, safe file tools, first LLM adapter)

 Phase 2: Structured tool-calling agent loop

 Phase 3: Code editing, approvals, and test verification

 Phase 4: Persistent task history, custom instructions, and user-defined skills

 Phases 5–9: Cloud API, PostgreSQL, BullMQ/Redis workers, isolated Docker workspaces, dashboard

Workspace Packages:-

packages/shared (@pluto/shared) — PlutoError domain errors and pino-based secret-redacting logger.
packages/config (@pluto/config) — Zod-validated environment configuration loader.

Local Verification (Maintainers):-
bash
pnpm install
pnpm run format:check
pnpm run lint
pnpm run typecheck
pnpm run test

Ownership:-

Proprietary project. See docs/ for architecture, roadmap, threat model, and ADRs.
