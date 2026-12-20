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
