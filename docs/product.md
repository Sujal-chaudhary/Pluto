# Pluto — Product Overview

- **Current Stage:** Phase 0 — Engineering Foundation (In Progress)
- **Distribution Target:** Proprietary, privately owned Bring-Your-Own-Key (BYOK) developer tool (CLI first, cloud platform later).

## Vision

Pluto is a TypeScript-first AI coding agent that developers interact with in natural language from a terminal (and later a web dashboard) to inspect repositories, plan engineering tasks, modify files through schema-validated tools, execute approved verification commands, and produce reviewable diffs and truthful reports.

## Core Principles

1. **Repository-first:** Inspect structure and conventions before modifying files.
2. **Plan before execution:** Surface an explicit plan before edits.
3. **Tool-driven & verifiable:** Use Zod-validated tools and real verification runs rather than unverified model claims.
4. **Bounded autonomy & human control:** Enforce step/time/output budgets and explicit approval gates for high-impact actions.
5. **Security by design:** Treat repository files, custom instructions, skills, and command outputs as untrusted data.

## Explicit First-Version Non-Goals

- Foundation model training/fine-tuning or general computer-use automation.
- Multi-agent swarms before single-agent execution is reliable.
- Unrestricted shell access or unapproved execution of bundled skill scripts.
- Automatic Git merges or production deployments without human review.
