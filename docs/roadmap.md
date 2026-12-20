# Pluto — Delivery Roadmap

## Phase Overview

- [x] **Phase 0: Engineering Foundation** _(Completed 2026-12-20)_
  - [x] Milestone 0.1: `pnpm` workspace monorepo, strict TypeScript/ESM, ESLint, Prettier, Vitest, `@pluto/shared` skeleton, `docs/` tracking structure (see ADR 0001)
  - [x] Milestone 0.2: Typed domain errors (`PlutoError` + `isPlutoError`) & secret-redacting structured logger (`pino`) in `@pluto/shared`
  - [x] Milestone 0.3: Zod runtime configuration validation & loader (`@pluto/config`)
  - [x] Milestone 0.4: GitHub Actions CI (green with SHA-256 `git clone` support + `contents: read`) & truthful root `README.md` with CI badge
- [ ] **Phase 1: Repository-Aware CLI** _(Next Up — start with Milestone 1.1: `@pluto/workspace`)_ (`agent inspect`, read-only `agent` session, ignore-safe file tools, first `LLMProvider`)
- [ ] **Phase 2: Tool-Calling Agent Loop** (Tool registry, Zod schemas, bounded execution loop)
- [ ] **Phase 3: Code Editing & Verification** (`write_file`/`apply_patch`, plan-before-edit, command policy, approvals, verification)
- [ ] **Phase 4: Reliable Local Agent** (Persistent history, resumption, `AGENTS.md`/`instructions.md`, `SKILL.md` discovery & management)
- [ ] **Phase 5: Cloud Control Plane** (API, PostgreSQL, auth/tenant isolation, BullMQ queue)
- [ ] **Phase 6: Isolated Cloud Execution** (Worker, non-root Docker workspace provisioner, cleanup)
- [ ] **Phase 7: Live Progress & Approvals** (SSE event stream, remote approval/cancellation)
- [ ] **Phase 8: Web Dashboard & Git Integration** (React UI, authorized branch push / PR creation)
- [ ] **Phase 9: Hardening & Evaluation** (Benchmark suite, load/failure testing, deployment guide)
