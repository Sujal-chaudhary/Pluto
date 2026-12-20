# Pluto — Learning Log

## Milestone 0.1 — Strict TypeScript Foundation (2026-12-16)

### Key Concepts Covered

1. **Compile-Time Types vs. Runtime Environment (`@types/node`):** TypeScript erases types at build time and trusts `@types/*` ambient declarations. Matching `@types/node` major version (`^22`) to the Node LTS runtime (`v22`) prevents false-positive builds that fail at runtime.
2. **Lockfile Single Source of Truth (`pnpm-lock.yaml` vs. `package-lock.json`):** Mixing package managers causes non-deterministic dependency trees and phantom hoisting differences (`pnpm` uses strict content-addressable symlinks so packages cannot accidentally import undeclared transitive dependencies).
3. **Strict TypeScript Flags Beyond `strict: true`:**
   - `noUncheckedIndexedAccess`: Types `arr[0]` and `record[key]` as `T | undefined` instead of lying that out-of-bounds keys always exist.
   - `exactOptionalPropertyTypes`: Distinguishes omitting `{ foo?: string }` from explicitly passing `{ foo: undefined }`.
   - `verbatimModuleSyntax`: Guarantees 1-to-1 predictable erasure of `import type` statements for native Node ESM.
4. **`pnpm` Workspaces & TypeScript Project References (`composite: true` + `tsc -b`):** `pnpm-workspace.yaml` links internal packages (`apps/*`, `packages/*`) by scoped name (e.g., `@pluto/shared`) and blocks undeclared imports. `composite: true` + `tsc -b` compiles packages in dependency order and caches `.tsbuildinfo`. Turborepo sits _on top_ of `pnpm` workspaces for build caching and can be added later without changing folders.

## Milestones 0.2 – 0.4 — Errors, Logger, Zod Config & CI (2026-12-17 to 2026-12-20)

### Key Concepts Covered

1. **Typed Domain Errors (`PlutoError` + `ErrorCode`):** Replacing plain `new Error("...")` with a union `ErrorCode` and `retryable` boolean lets the agent loop and future cloud workers decide programmatically whether to retry or fail fast. `isPlutoError(value: unknown): value is PlutoError` safely narrows `catch (err)` blocks.
2. **Structured Secret-Redacting Logging (`pino`):** Logging `{ key: value }` JSON objects with `redact.paths` hides sensitive fields (`apiKey`, `LLM_API_KEY`, `token`, `authorization`, `password`, `secret`, and nested `*.secret`) as `[REDACTED]`. Injecting a custom `stream` allows deterministic in-memory unit testing.
3. **Runtime Validation with Zod (`@pluto/config`):** TypeScript types erase at runtime; Zod validates external `.env` data, coerces string numbers (`z.coerce.number()`), and generates the matching TS type via `z.infer<typeof schema>`. Using `safeParse` converts raw Zod errors into clean `PlutoError` instances without leaking secret values.
4. **Monorepo Front Door (`src/index.ts` → `dist/index.js` + `dist/index.d.ts`):** Every package re-exports its public API through `src/index.ts`, exposed via `package.json`'s `"exports"` and refreshed by `pnpm typecheck` (`tsc -b`).
5. **GitHub Actions CI & SHA-256 Git Repositories:** GitHub Actions runs automatically from `.github/workflows/ci.yml` with least-privilege `permissions: contents: read`. SHA-256 Git repos (64-char hashes) require `git clone` (rather than `actions/checkout@v4`'s SHA-1 `git init`) so client and server object formats match.
