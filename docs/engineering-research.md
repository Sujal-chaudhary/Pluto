# Pluto — Engineering Research Notes

## 2026-12-16 — Phase 0 Toolchain Investigation

1. **Node Runtime vs. `@types/node` Alignment:**
   - Local runtime is Node.js `v22.19.0` (LTS). Initially, `@types/node` was `^26.6.11`.
   - _Finding:_ Compiling against newer Node major `@types` disables compile-time detection of APIs missing in Node 22. Aligned `@types/node` to `^22.0.0`.
2. **TypeScript 7 (`7.0.2`) Package Exports & ESLint Compatibility:**
   - Inspecting `node_modules/typescript/package.json` in `typescript@7.0.2` showed its default `"."` export points to `./lib/version.cjs` (exposing only `version` and `versionMajorMinor`), removing the legacy JS `ts.createSourceFile` compiler API.
   - _Verification & Decision:_ Running `eslint` with `typescript-eslint@8.76.0` threw `Error: typescript-eslint does not support TS 7.0.` (`peerDependencies: ">=4.8.4 <6.1.0"`). Per Lead Engineer approval, we pinned `typescript` to `^6.0.3` so `tsc -b` and `typescript-eslint` share a single unified compiler.
3. **Native ESM + `verbatimModuleSyntax`:**
   - Using `"module": "NodeNext"` with `"verbatimModuleSyntax": true` forces type-only imports to use `import type`, preventing runtime `SyntaxError` crashes where Node attempts to import erased TypeScript interfaces.
