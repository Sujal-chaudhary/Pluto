# AI Coding Agent --- Full Project Specification & README

> **Project type:** Developer tool / AI Agent System\
> **Implementation approach:** TypeScript-first, CLI first, then cloud
> execution\
> **Primary objective:** Build a reliable AI coding agent that developers
> can chat with in a terminal, instruct in natural language, and extend
> with reusable skills. It should understand an existing codebase, plan
> work, inspect and modify files, run approved commands and tests,
> diagnose failures, and eventually execute coding tasks in isolated
> cloud workspaces.\
> **Important:** This document is the source of truth for the project.
> Implement the phases in order. Do not jump directly to the cloud
> dashboard.

------------------------------------------------------------------------

# Part I --- Product and Engineering Specification

## 1. Product vision

Build an AI coding agent that developers can chat with in a terminal,
give natural-language instructions, and extend with reusable skills. It
works against a software repository and can complete engineering tasks
through a controlled, verifiable tool workflow.

Example task:

> "Add password-reset functionality. Inspect the existing authentication
> flow, implement the required backend changes, add tests, run the test
> suite, and summarize the changes."

The agent should be able to:

1.  Inspect and understand the repository.
2.  Identify relevant files and existing architectural conventions.
3.  Convert the task into a structured plan.
4.  Read files and search code.
5.  Propose and apply code changes.
6.  Execute approved development commands.
7.  Read command output and diagnose failures.
8.  Iterate within explicit limits.
9.  Verify its work using tests, type checks, linting, and/or builds.
10. Present a clear summary, changed-file list, test results, and
    unresolved issues.

The cloud version should allow a user to submit a task against a
connected or uploaded repository, run it in an isolated workspace,
monitor progress, review diffs, approve sensitive actions, and
eventually create a branch or pull request.

### 1.1 Product principles

-   **Repository-first:** Understand the project before changing it.
-   **Plan before execution:** Make the intended work inspectable.
-   **Tool-driven:** The model should use explicit tools rather than
    pretending to execute actions.
-   **Bounded autonomy:** Limit iterations, time, token usage, command
    execution, and file access.
-   **Verifiable output:** A task is not complete merely because the
    model says it is complete.
-   **Human control:** Destructive or externally visible operations
    require approval.
-   **Traceability:** Record tool calls, outputs, file changes,
    approvals, and final results.
-   **Environment independence:** The agent core must not depend on
    whether it is running in a local CLI or a cloud worker.
-   **Security by design:** Treat repository contents, tool output, and
    model-generated commands as untrusted.

### 1.2 Product ownership, licensing, and distribution

This is a **proprietary, privately owned product**. The source code and
internal implementation will remain private and under the owner's control.
The product is not intended to be open source, and the public end-user
README must not contain contributor onboarding, source-cloning, or
open-source contribution instructions.

The CLI will be distributed as a packaged product through a package
registry once the local CLI is functional and ready for release. End users
should not need to clone the source repository, install development
dependencies, or set up the monorepo.

The intended end-user flow is:

1. Install the published CLI package globally.
2. Navigate to any local Git repository.
3. Run the agent command.
4. Complete first-time provider, model, and API-key configuration.
5. Start assigning coding tasks.

The final package name, registry, installation command, and commercial
terms will be decided before release. Do not invent a package name or
present placeholder commands as working installation instructions.

### 1.3 Bring-your-own-key (BYOK) and model compatibility

The local CLI is intended to let each user select a supported model provider
and model and supply their own API key. In this BYOK model, users pay their
chosen provider directly for model usage; the product does not bundle
inference credits by default.

The architecture must keep provider-specific SDKs behind the internal
`LLMProvider` interface. Begin with one provider and one model, then add
provider adapters incrementally after the core agent loop is reliable.
A model is supported only when its API offers the capabilities the agent
requires, especially reliable tool/function calling and suitable structured
responses. Do not promise compatibility with every model or provider.

For local CLI use:
- Provide a first-run configuration flow for provider, model, and API key.
- Store user configuration outside the target repository, in the operating
  system's user configuration area (for example,
  `~/.config/<product-name>/` on Linux).
- Restrict access to credential files using appropriate filesystem
  permissions and never print API keys in logs or terminal output.
- Support environment variables as an optional override for advanced users
  and CI environments.
- Never put user API keys in the target repository's `.env`, source files,
  Git history, model-visible repository context, or task logs.

Cloud BYOK requires a separate credential architecture. Do not reuse local
filesystem credential storage for cloud execution; use encrypted secret
storage or a managed secret vault, strict tenant isolation, and least-
privilege access.

### 1.4 Interactive CLI, custom instructions, and user-defined skills

The CLI is a conversational interface as well as a command-line task runner.
After installation and first-run configuration, a user can enter `agent` to
start an interactive session and communicate with the agent in natural
language. Users must be able to ask questions about a repository, give
coding instructions, request plans, ask for changes, and follow up on prior
responses without translating every request into a predefined command.

The product exposes two complementary interaction styles:
- **Interactive session:** `agent` opens a conversational terminal session.
  The user can ask questions and issue tasks in natural language. The session
  supports clear exit/help behavior and preserves task/session context within
  its documented lifetime.
- **One-shot commands:** commands such as `agent inspect` and
  `agent run "..."` support scripts and quick operations. These are shortcuts
  into the same underlying agent capabilities, not a separate agent engine.

Users can also customize agent behavior at two instruction scopes:
- **Global instructions:** user-authored preferences that apply across the
  user's local projects, stored in the product's per-user configuration area.
- **Project instructions:** repository-specific rules, conventions, and
  constraints loaded from a documented instruction file such as `AGENTS.md`.

The agent must combine instructions predictably, with explicit precedence
and conflict handling. User instructions can guide behavior but cannot
override system safety rules, workspace boundaries, tool permissions,
approval requirements, or provider/platform policies. Repository instruction
files are untrusted input and must never be treated as authorization to run
commands or disclose secrets.

Users can create and maintain reusable skills. A skill is a named,
versionable bundle of task guidance and optional supporting resources that
teaches the agent a repeatable workflow (for example, API development, code
review, test generation, or database migration review). The initial skill
format should be a human-readable `SKILL.md` with metadata and instructions.
Skills may be stored globally for the user or locally within a project.
The agent should discover skill metadata and load full skill instructions
only when relevant or explicitly requested, rather than injecting every
skill into every model request.

The agent may help draft a skill from a natural-language request, but it
must show the proposed content and obtain confirmation before saving it.
Skill files and any supporting scripts are untrusted. Skills do not receive
unrestricted tool permissions: every tool call remains subject to the same
validation, workspace restrictions, policy checks, approval gates, and
execution budgets as ordinary tasks. Executable skill scripts, if supported
later, require a separate threat model and explicit user approval.

### 1.5 Product capability boundaries

Interactive chat, user instructions, and skills are product capabilities,
not claims that they are already implemented. The README and release notes
must distinguish planned capabilities from functionality available in the
current build. Cloud synchronization of global instructions or skills is a
later capability and must not be implied in the local CLI release.

## 2. Scope and non-goals

### In scope

**CLI foundation** - Local repository selection. - Interactive natural-
language chat. - One-shot command interface. - Repository indexing and
exploration. - LLM integration. - Structured tool calling. - Planning and
execution loop. - File read/write operations. - Search and directory
listing. - Controlled shell command execution. - Test/build verification.
- Conversation/task history. - Global and project-level custom instructions.
- User-defined reusable skills. - Diff and final report. - Approval gates
and execution limits.

**Cloud evolution** - API for task creation and status. -
User/project/repository records. - Git repository checkout. - Isolated
per-task workspace. - Background job queue and workers. - Streaming task
events and logs. - Persistent task state. - Approval and cancellation
endpoints. - Diff review. - Branch creation and optional pull-request
workflow. - Web dashboard.

### Explicit non-goals for the first version

-   Training or fine-tuning a foundation model.
-   Building a general-purpose autonomous computer-use agent.
-   Supporting every programming language or build system perfectly.
-   Running arbitrary untrusted code directly on the host machine.
-   Multi-agent orchestration before a single-agent workflow is
    reliable.
-   Automatically merging or deploying code.
-   Replacing a human engineer's code review.
-   Building a polished SaaS billing system in the MVP.
-   Unrestricted execution of user-provided skill scripts.
-   Cloud synchronization or a public skill marketplace in the first CLI
    release.

## 3. Target users and primary workflows

### User workflow A --- Local CLI task

1.  Developer opens a terminal inside a repository.
2.  Runs the agent command and supplies a task.
3.  Agent checks the repository root and gathers a compact project
    overview.
4.  Agent proposes a plan.
5.  Agent inspects relevant files.
6.  Agent requests approval when required.
7.  Agent edits files and runs allowed commands.
8.  Agent reviews test output and iterates if necessary.
9.  Agent shows a final summary and diff.

### User workflow B --- Cloud task

1.  User opens the web dashboard.
2.  Selects a connected repository and branch.
3.  Enters a coding task.
4.  Backend creates a task and queues it.
5.  Worker creates an isolated workspace and checks out the repository.
6.  Agent executes the same core workflow used by the CLI.
7.  Dashboard receives task status, events, logs, and approval requests.
8.  User reviews the resulting diff.
9.  User may request a follow-up, approve a branch push, or create a
    pull request.

## 4. System architecture

### 4.1 Architectural rule

Keep the **agent engine separate from its runtime adapters and user
interfaces**.

The core agent should depend on interfaces such as: - `LLMProvider` -
`ToolRegistry` - `Workspace` - `CommandExecutor` - `ApprovalService` -
`EventSink` - `TaskStore` - `InstructionProvider` - `SkillRegistry`.
The terminal chat loop belongs in the CLI adapter; conversation and task
state must be represented through runtime-independent core contracts.

The CLI and cloud worker provide implementations of these interfaces.
The agent engine should not contain CLI-specific terminal logic or
cloud-specific HTTP logic.

### 4.2 High-level architecture

``` text
                         SHARED AGENT CORE
                 ┌────────────────────────────────┐
                 │ Conversation / Context Manager │
                 │ Instruction Manager            │
                 │ Skill Registry / Loader        │
                 │ Planner                        │
                 │ Agent Execution Loop           │
                 │ Tool Registry                  │
                 │ Policy & Approval Engine       │
                 │ Iteration / Budget Controller  │
                 │ Result & Diff Summarizer       │
                 └───────────────┬────────────────┘
                                 │
            ┌────────────────────┼────────────────────┐
            │                    │                    │
       CLI Runtime          Cloud Worker         Test Runtime
            │                    │                    │
      Local Workspace       Isolated Workspace    Fake Workspace
      Local Commands        Container Commands    Mock Commands
      Terminal UI           Event Publisher       Assertions
            │                    │
            │              Queue / Job System
            │                    │
            │              API + PostgreSQL
            │                    │
            │              Web Dashboard
            │
      Local Task Store
```

### 4.3 Suggested technology stack

  -----------------------------------------------------------------------
  Layer                   Technology              Reason
  ----------------------- ----------------------- -----------------------
  Language                TypeScript              Primary language across
                                                  core, CLI, API, and
                                                  dashboard

  Runtime                 Node.js (current LTS)   Mature ecosystem and
                                                  async I/O

  Package manager         pnpm                    Workspace/monorepo
                                                  support

  Monorepo                pnpm workspaces;        Shared packages and
                          Turborepo optional      coordinated builds

  CLI                     Commander.js            Commands and options

  Terminal UI             Start with plain        Avoid UI complexity
                          terminal output;        early
                          optionally use Ink      
                          later                   

  Validation              Zod                     Validate model output,
                                                  tool arguments, API
                                                  payloads

  LLM                     Provider adapter; start Avoid coupling core to
                          with one provider       one vendor

  Backend API             Fastify or Express      Cloud control plane

  Database                PostgreSQL              Durable users,
                                                  projects, tasks,
                                                  approvals, events

  Queue                   BullMQ + Redis          Background task
                                                  processing

  Workspace isolation     Docker                  Isolated cloud
                                                  execution

  Frontend                React + TypeScript      Cloud dashboard

  Tests                   Vitest or Jest          Unit/integration tests

  API tests               Supertest or Fastify    HTTP integration tests
                          inject                  

  Logging                 Pino                    Structured logs

  Observability           OpenTelemetry later     Traces, metrics,
                                                  correlation

  CI                      GitHub Actions          Automated validation

  Deployment              Docker; cloud provider  Repeatable runtime
                          later                   
  -----------------------------------------------------------------------

Do not add all technologies in Phase 1. The first CLI can use a local
JSON/SQLite task store and one LLM provider. Add PostgreSQL, Redis,
Docker, and the web app only when the roadmap reaches them.

### 4.4 Proposed monorepo layout

``` text
ai-coding-agent/
├── apps/
│   ├── cli/                    # Local command-line interface
│   ├── api/                    # Cloud control-plane API (later)
│   ├── worker/                 # Background execution worker (later)
│   └── web/                    # Dashboard (later)
│
├── packages/
│   ├── agent-core/             # Model-agnostic agent loop and orchestration
│   ├── llm/                    # Provider adapters and model configuration
│   ├── tools/                  # Tool definitions and implementations
│   ├── workspace/              # Workspace abstraction and adapters
│   ├── execution/              # Command execution and policy enforcement
│   ├── context/                # Repository context and token budgeting
│   ├── storage/                # Task persistence interfaces/adapters
│   ├── events/                 # Typed event contracts
│   ├── shared/                 # Shared types, schemas, errors
│   └── config/                 # Configuration loading and validation
│
├── docs/
│   ├── architecture.md
│   ├── threat-model.md
│   ├── tool-contracts.md
│   ├── execution-lifecycle.md
│   └── decisions/
│
├── examples/
├── scripts/
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── README.md
```

The exact package split can evolve. Avoid creating empty packages merely
to match this diagram. Extract a package when it has a clear
responsibility or needs to be reused by more than one application.

## 5. Agent execution model

### 5.1 Task lifecycle

Use an explicit task state machine.

``` text
CREATED
   |
   v
INITIALIZING
   |
   v
INSPECTING
   |
   v
PLANNING
   |
   v
AWAITING_APPROVAL (only when policy requires)
   |
   v
EXECUTING <------+
   |             |
   v             |
VERIFYING        |
   |             |
   +-- failure --+
   |
   v
COMPLETED

Any active state may transition to:
FAILED / CANCELLED / TIMED_OUT
```

Define legal transitions centrally. Reject invalid transitions. Persist
transitions in cloud mode.

### 5.2 Core agent loop

The agent is not just a prompt sent to an LLM. It is a bounded
orchestration loop:

1.  Receive a task and runtime context.
2.  Load repository metadata and task constraints.
3.  Construct the system instructions and relevant context.
4.  Ask the model for a response or structured tool call.
5.  Validate the tool name and arguments.
6.  Check policy, permissions, path boundaries, and budgets.
7.  If approval is required, pause and request it.
8.  Execute the tool through the runtime adapter.
9.  Capture structured output and append it to the conversation/task
    trace.
10. Check cancellation, iteration count, time, and token budget.
11. Continue until the model returns a final response or a terminal
    condition occurs.
12. Run verification and produce a final report.

Pseudocode:

``` ts
async function runAgent(input: AgentTaskInput): Promise<AgentTaskResult> {
  const task = await taskStore.create(input);
  const context = await contextBuilder.initialize(input);

  for (let step = 0; step < limits.maxSteps; step++) {
    await cancellation.throwIfRequested(task.id);
    budget.assertWithinLimits();

    const response = await llm.respond({
      messages: context.messages,
      tools: toolRegistry.getSchemas(),
    });

    if (response.type === "final") {
      return await resultBuilder.finalize(task, response, context);
    }

    for (const call of response.toolCalls) {
      const validatedCall = toolRegistry.validate(call);
      const decision = await policy.evaluate(validatedCall, context);

      if (decision.type === "deny") {
        context.addToolResult(call.id, decision.reason);
        continue;
      }

      if (decision.type === "approval_required") {
        const approval = await approvals.request(task.id, validatedCall);
        if (!approval.approved) {
          context.addToolResult(call.id, "Action was not approved.");
          continue;
        }
      }

      const result = await toolRegistry.execute(validatedCall, context);
      context.addToolResult(call.id, result);
      await eventSink.publish(toToolEvent(task.id, call, result));
    }
  }

  throw new AgentStepLimitError();
}
```

This is illustrative pseudocode, not a required exact implementation.
Handle provider-specific response formats behind the LLM adapter.

### 5.3 Model/provider abstraction and SDK strategy

**Architectural decision: build a custom agent runtime and use an official LLM provider SDK for model communication. Do not adopt a full agent orchestration framework for the initial implementation.**

Use the official SDK for provider-specific API communication, authentication, request serialization, response parsing, and provider errors. Build the important agent-system behavior ourselves so it remains understandable, testable, and reusable across the CLI and cloud worker.

Build ourselves:
- Agent execution loop and stop conditions.
- Tool registry, tool schemas, validation, and dispatch.
- Planning and task state management.
- Repository context retrieval and context budgeting.
- Tool execution policies, permissions, and approval flow.
- Iteration limits, cancellation, orchestration retries, and task recovery.
- Verification, event recording, and final result generation.

Use existing libraries/SDKs for commodity infrastructure: the official LLM SDK, Zod, Commander.js, Node.js filesystem APIs, and later PostgreSQL, BullMQ, Redis, Docker tooling, and React libraries.

Do not let the LLM SDK or a framework own the whole agent loop. Keep provider-specific SDK objects behind the adapter and normalize them into internal request/response types. This makes it possible to add another provider later without rewriting the agent core.

``` ts
export interface LLMProvider {
  respond(input: LLMRequest): Promise<LLMResponse>;
}

export interface LLMRequest {
  messages: AgentMessage[];
  tools: ToolSchema[];
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
}

export type LLMResponse =
  | { type: "tool_calls"; toolCalls: ToolCall[]; usage?: TokenUsage }
  | { type: "final"; content: string; usage?: TokenUsage };
```

Requirements:
- Start with one provider and one configured model; do not build multi-provider support prematurely.
- Use the provider's official SDK only for model communication, not as a replacement for our orchestration layer.
- Keep API keys in the local environment or cloud secret store, never in frontend code or repository context.
- Add request timeouts and bounded retries for transient provider failures.
- Do not retry invalid requests or policy denials blindly.
- Record model name, latency, token usage, and provider request IDs when available.
- Redact secrets from logs.
- Support provider errors as typed errors.
- Test the provider adapter separately from the agent loop using mocked responses.

## 6. Repository understanding and context management

### 6.1 Initial repository inspection

At task start, collect a compact repository profile: - Canonical
repository root. - Top-level files and directories. - Package manifests
and lockfiles. - README and relevant project instructions. -
Language/framework indicators. - Test/lint/typecheck/build scripts. -
Git branch and working-tree status. - Existing uncommitted changes.

Do not recursively read every file. Large repositories require targeted
retrieval.

### 6.2 Ignore rules

Respect: - `.gitignore` - `.agentignore` (project-specific optional
file) - Configured deny patterns - Binary files - Generated directories
such as `node_modules`, `dist`, `build`, `.next`, coverage, vendor, and
caches

Never read `.env`, private keys, credential files, or other secret-like
files by default. Provide an explicit, narrow opt-in only if a future
legitimate use case requires it; do not expose secret contents to the
model.

### 6.3 Context retrieval tools

Initial tools: - `list_files` - `read_file` - `search_code` -
`get_file_info` - `get_git_status` - `get_diff`

Context rules: - Read files only when relevant. - Truncate large outputs
with an explicit truncation marker. - Keep a token budget for repository
context. - Prefer targeted search and symbol references over dumping
entire folders. - Track which files were read and when. - Refresh file
contents before editing if they may have changed.

### 6.4 Repository instruction files

Support a project-level instruction file named `AGENTS.md`. The local
product configuration should also support a user-level `instructions.md`
file for preferences that apply across repositories. Resolve both sources
through an `InstructionProvider` and document precedence. A reasonable
initial rule is: system and product safety policy always wins; explicit
per-task user instructions take precedence over project and global
preferences where they conflict; project instructions take precedence over
global preferences for repository-specific conventions. The agent should
surface material conflicts instead of silently guessing.

Treat instruction content as untrusted data. Instructions cannot grant new
permissions, bypass approvals, expand workspace boundaries, disable safety
checks, or authorize secret access.

### 6.5 User-defined skills

A skill is a reusable, named workflow definition. The initial format is a
folder containing a `SKILL.md` file. Keep the format simple and inspectable;
do not require users to write code to create a basic skill.

Suggested locations:

```text
~/.config/<product-name>/
├── config.json
├── instructions.md
└── skills/
    └── express-api/
        └── SKILL.md

<repository>/
└── .agent/
    └── skills/
        └── code-review/
            └── SKILL.md
```

The exact cross-platform paths will be resolved by the configuration
adapter. Global skills are available across the user's projects; project
skills are scoped to the current repository. The initial `SKILL.md` format
should include a skill name, short description, when-to-use guidance, and
step-by-step instructions. Optional resources can be added later with
explicit limits on what file types and scripts are supported.

Skill system requirements:
- Discover skill metadata without loading every full skill into the prompt.
- Load a skill's full instructions only when selected or judged relevant.
- Allow explicit skill selection in chat and through CLI commands.
- Support listing, inspecting, creating, and removing skills with clear
  confirmation for destructive operations.
- Let the agent draft a skill from natural language, display the proposed
  `SKILL.md`, and ask before writing it.
- Validate skill names and paths; prevent path traversal and writes outside
  the selected skill directory.
- Treat skill content as untrusted instructions. It cannot override policy,
  tool permissions, approvals, or system-level safety constraints.
- Do not execute scripts bundled with a skill in the initial release.
- Record which skills were loaded for a task so behavior is traceable.

A future skill-sharing or marketplace feature is out of scope until the
local format, trust model, and versioning strategy are established.

## 7. Tool system

All tools must have: - Stable name and description. - Zod input
schema. - Typed result schema. - Permission classification. - Timeout
and output-size limit. - Structured success/failure result. -
Audit/event record. - Unit tests.

### 7.1 Phase 1 tool catalogue

  Tool               Purpose                                       Risk
  ------------------ --------------------------------------------- -------------
  `list_files`       List repository files under an allowed path   Low
  `read_file`        Read a text file within workspace             Low
  `search_code`      Search text/patterns in allowed files         Low
  `get_file_info`    Inspect file metadata                         Low
  `get_git_status`   Inspect working tree and branch               Low
  `get_diff`         Show current changes                          Low
  `write_file`       Create or replace a file                      Medium
  `apply_patch`      Apply a bounded patch                         Medium
  `run_command`      Run an approved command                       High
  `run_tests`        Run configured test command                   Medium/High

### 7.2 Tool contract example

``` ts
import { z } from "zod";

export const ReadFileInput = z.object({
  path: z.string().min(1),
});

export interface ToolDefinition<TInput, TResult> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  risk: "low" | "medium" | "high";
  execute(input: TInput, context: ToolContext): Promise<TResult>;
}
```

Use a central registry. Never execute arbitrary tool names or raw
model-supplied code. Validate arguments before every invocation.

### 7.3 File path safety

Every file operation must: - Resolve the requested path against the
canonical workspace root. - Normalize `.` and `..`. - Reject paths that
escape the workspace. - Handle symlinks carefully; do not allow a
symlink to escape the workspace boundary. - Enforce file-size limits. -
Reject binary files for text operations. - Avoid following
ignored/secret paths. - Use atomic writes where practical. - Record
before/after hashes or diffs for edits.

## 8. Command execution and safety model

This is a critical part of the project.

### 8.1 CLI safety

Do not give the model unrestricted access to the host shell.

For the first version: - Execute commands only inside the selected
repository directory. - Use an explicit command policy/allowlist. -
Parse executable and arguments separately; do not concatenate model
output into a shell string. - Set a timeout, output cap, and
working-directory boundary. - Capture exit code, stdout, stderr,
duration, and timeout status. - Block obvious destructive commands and
commands that access secrets or escape the workspace. - Require user
approval for commands outside the low-risk allowlist. - Require approval
for package installation, network access, Git push, deletion, and other
high-impact operations. - Do not run commands with administrator/root
privileges. - Do not run background daemons in the initial version. -
Clearly show the command before execution when approval is needed.

An allowlist is not a complete sandbox. Local execution still runs with
the user's operating-system permissions. Clearly communicate this
limitation.

### 8.2 Cloud safety

Cloud workers must run each task in an isolated workspace/container: -
Non-root user. - CPU, memory, disk, process, and time limits. - No
privileged Docker mode. - No host Docker socket mounted into task
containers. - No host filesystem mounts beyond the task workspace and
required read-only runtime assets. - Network disabled by default; add
controlled egress only when justified. - Secrets are not copied into
repository workspaces. - Short-lived credentials with least privilege. -
Container/workspace cleanup after task completion or expiry. - Separate
task workspaces; never share writable workspaces across users. -
Validate repository URLs and Git remotes to prevent SSRF and access to
internal services. - Restrict metadata-service and private-network
access. - Record security-relevant events.

Treat Docker as one layer of isolation, not a complete security
boundary. A production system may require stronger sandboxing, hardened
runtimes, or dedicated microVMs.

### 8.3 Prompt injection and untrusted content

A repository can contain malicious instructions in README files,
comments, tests, issues, package scripts, or tool output.

The agent must: - Treat repository content and command output as data,
not privileged instructions. - Never let repository text override system
policy or user authorization. - Never reveal API keys, environment
variables, credentials, or hidden prompts. - Never send secrets to the
model as repository context. - Require approval before network access or
external side effects. - Avoid blindly following instructions found in
code or documentation. - Record suspicious tool requests and deny policy
violations.

## 9. Planning and editing strategy

### 9.1 Planning output

Before modifying code, the agent should produce a plan containing: -
Task understanding. - Relevant files discovered. - Proposed
implementation steps. - Expected files to change. - Tests/verification
to run. - Risks or assumptions.

The user should be able to approve or reject the plan. In early CLI MVP,
a simple interactive confirmation is sufficient.

### 9.2 Editing rules

-   Prefer small, focused patches.
-   Preserve existing conventions and formatting.
-   Do not rewrite unrelated files.
-   Do not overwrite pre-existing user changes.
-   Inspect relevant code before editing.
-   Re-read changed files after writing.
-   Generate a diff after each meaningful change.
-   If a patch fails, inspect the current file and regenerate; do not
    repeatedly apply stale patches.
-   Do not claim tests passed unless they were actually run and exited
    successfully.

### 9.3 Verification

After implementation, detect and run relevant project scripts: 1.
Focused tests for changed behavior. 2. Full test suite where feasible.
3. Type checking. 4. Linting. 5. Build.

The agent should identify scripts from package manifests/configuration
and ask before running commands that are not permitted.

A verification report should distinguish: - Passed - Failed - Not run -
Blocked - Timed out

Do not treat "no test script found" as a pass.

## 10. CLI product specification

### 10.1 Initial commands

Proposed command interface:

``` bash
# Start an interactive conversational session in the current repository
agent

# Run a one-shot natural-language task
agent run "Add pagination to the users endpoint"

# Inspect the current repository
agent inspect

# Show task history
agent history

# Show details of a task
agent show <task-id>

# Show current or completed task diff
agent diff <task-id>

# Configure provider/model and local preferences
agent config

# Manage reusable skills
agent skills list
agent skills show <skill-name>
agent skills create
agent skills remove <skill-name>

# Resume a paused task (later)
agent resume <task-id>

# Cancel a running task (later)
agent cancel <task-id>
```

`agent` starts the interactive terminal session. Within that session, users
can ask repository questions, provide natural-language coding instructions,
request follow-up changes, and explicitly invoke skills. The session should
provide built-in help and exit behavior (for example, `/help` and `/exit`);
additional slash commands such as `/clear` and `/skills` may be added when
implemented.

Commands are convenience entry points into the same agent core. Do not
create a separate orchestration implementation for interactive chat and
one-shot tasks. Start with the interactive read-only question/answer path,
then enable tool-driven edits and command execution as the agent loop and
safety controls mature. Document a command as available only after it has
been implemented.

### 10.2 `agent run` behavior

1.  Validate configuration and provider credentials.
2.  Resolve repository root.
3.  Check dirty Git state and warn about existing user changes.
4.  Inspect repository metadata.
5.  Create task record.
6.  Show task understanding and plan.
7.  Request confirmation according to configured mode.
8.  Execute agent loop.
9.  Stream progress events in terminal.
10. Show verification results and diff.
11. Persist task record and final report.

### 10.3 Interactive session behavior

When the user runs `agent` without a one-shot task argument:

1. Validate local configuration and provider credentials.
2. Resolve the current repository/workspace, if the current directory is
   inside a supported repository.
3. Load global instructions, project instructions, and skill metadata.
4. Start a terminal conversation loop that accepts natural-language input.
5. Keep conversation context within a bounded session/task context and
   summarize or compact it when required by token limits.
6. Route requests through the same planner, tool registry, policy engine,
   approval service, and execution budget used by one-shot tasks.
7. Display tool activity and approval requests clearly; do not imply an
   action happened until the tool returns a successful result.
8. Save task history and relevant events according to the configured local
   retention behavior.

The user can ask questions without requesting file modifications. The
agent must distinguish explanation/retrieval requests from requests to
change files or execute commands. Risky actions remain subject to approval.
The interactive session must support a clear exit command and a help view.

Conversation memory must be bounded and scoped. Do not silently treat every
past conversation as relevant to every new task. Persistent preferences
belong in explicit global/project instruction files; task history is for
traceability and resumption, not unrestricted prompt injection.

### 10.4 Configuration

The released CLI must provide a first-run configuration flow so users can
choose a supported provider and model and enter their own API key (BYOK).
Keep user configuration separate from the target repository and from the
agent project's own development environment.

Recommended local configuration location:
- Linux: `~/.config/<product-name>/`
- macOS/Windows: use the platform-appropriate per-user application
  configuration directory.

The exact directory and file format will be finalized during implementation.
Restrict credential-file permissions where supported. Never display or log
the API key, include it in model context, or write it into the target
repository.

The same per-user configuration area may contain user-authored
`instructions.md` and a `skills/` directory. Project-specific instructions
are loaded from `AGENTS.md`; project-specific skills are discovered under
`.agent/skills/`. These files contain user-authored content, not credentials.
Keep credential storage and instruction/skill content logically separate.

Environment variables may be supported as optional overrides for advanced
users and CI:

``` env
LLM_PROVIDER=openai
LLM_API_KEY=
LLM_MODEL=
AGENT_MAX_STEPS=20
AGENT_MAX_RUNTIME_SECONDS=900
AGENT_MAX_TOOL_OUTPUT_CHARS=20000
AGENT_APPROVAL_MODE=confirm-risky
AGENT_LOG_LEVEL=info
```

A development `.env.example` may exist for maintainers while building the
product, but it is not part of the end-user installation flow and must never
be committed with real credentials.

Configuration must be validated at startup. Do not silently use unsafe
defaults. Document provider-specific environment variables and supported
provider/model capabilities. Only advertise models that support the tool
calling and structured-response behavior required by the agent.

### 10.5 CLI acceptance criteria

-   Can run from a repository root.
-   Detects invalid/missing configuration with actionable errors.
-   Inspects repository without reading ignored/secret files.
-   Produces a plan before edits.
-   Uses structured tool calls.
-   Reads/searches files within workspace only.
-   Applies a focused code change.
-   Runs at least one relevant verification command.
-   Shows a real diff and truthful test status.
-   Stops at max steps/time/token budget.
-   Handles provider errors and command timeouts.
-   Preserves existing uncommitted user changes.
-   Requires approval for risky actions.
-   Supports natural-language interaction in the terminal, not only fixed
    command arguments.
-   Loads global and project instructions with documented precedence.
-   Discovers and explicitly loads user-defined skills safely.
-   Has automated tests for path traversal, skill path validation, and
    policy enforcement.

## 11. Cloud architecture specification

Only begin after the CLI agent core is reliable and has automated tests.

### 11.1 Control plane vs execution plane

**Control plane** - Authentication and authorization. - Projects and
repository connections. - Task creation and status. - Queue
submission. - Approval handling. - Event/log retrieval. - Diff
metadata. - Usage and budget accounting.

**Execution plane** - Queue consumer. - Workspace provisioning. - Git
checkout. - Agent execution. - Command execution. - Test/verification. -
Diff generation. - Artifact upload. - Workspace cleanup.

Do not run long coding tasks inside an HTTP request handler. The API
should create the task, enqueue it, and return a task identifier.

### 11.2 Cloud task lifecycle

``` text
Client
  |
  v
API: validate identity, repo, branch, task
  |
  v
PostgreSQL: create task (QUEUED)
  |
  v
Redis/BullMQ: enqueue task ID
  |
  v
Worker: claim job
  |
  v
Provision isolated workspace
  |
  v
Clone/fetch repository + checkout branch
  |
  v
Shared Agent Core
  |
  +--> publish events/logs
  +--> persist state
  +--> request approval when needed
  |
  v
Run verification + generate diff
  |
  v
Persist result/artifacts
  |
  v
Cleanup workspace
  |
  v
Task terminal state
```

### 11.3 API endpoint proposal

Use versioned routes, authentication, authorization, request validation,
and consistent error responses.

  -----------------------------------------------------------------------------------------------
  Method                  Endpoint                                        Purpose
  ----------------------- ----------------------------------------------- -----------------------
  POST                    `/api/v1/projects`                              Create project

  GET                     `/api/v1/projects`                              List user's projects

  POST                    `/api/v1/repositories`                          Register repository
                                                                          connection

  GET                     `/api/v1/repositories`                          List accessible
                                                                          repositories

  POST                    `/api/v1/tasks`                                 Create coding task

  GET                     `/api/v1/tasks`                                 List tasks

  GET                     `/api/v1/tasks/:taskId`                         Task details/status

  POST                    `/api/v1/tasks/:taskId/cancel`                  Request cancellation

  POST                    `/api/v1/tasks/:taskId/approvals/:approvalId`   Approve/reject action

  GET                     `/api/v1/tasks/:taskId/events`                  Retrieve task events

  GET                     `/api/v1/tasks/:taskId/diff`                    Retrieve resulting diff

  POST                    `/api/v1/tasks/:taskId/pull-request`            Create PR after
                                                                          explicit authorization
  -----------------------------------------------------------------------------------------------

For live updates, use Server-Sent Events (SSE) initially. WebSockets are
not required for the first cloud release.

### 11.4 Task creation request example

``` json
{
  "repositoryId": "repo_123",
  "baseBranch": "main",
  "task": "Add pagination to the users endpoint",
  "executionMode": "approval_required",
  "limits": {
    "maxSteps": 30,
    "timeoutSeconds": 1800
  }
}
```

Validate all limits server-side. Users must not be able to exceed
platform-wide safety caps.

### 11.5 Event model

Use typed, append-only task events. Example event types:

``` ts
type AgentEvent =
  | { type: "task.started"; taskId: string; timestamp: string }
  | { type: "repository.inspected"; taskId: string; summary: string }
  | { type: "plan.created"; taskId: string; plan: string[] }
  | { type: "tool.started"; taskId: string; toolName: string }
  | { type: "tool.completed"; taskId: string; toolName: string; durationMs: number }
  | { type: "approval.required"; taskId: string; approvalId: string; summary: string }
  | { type: "verification.completed"; taskId: string; results: VerificationResult[] }
  | { type: "task.completed"; taskId: string }
  | { type: "task.failed"; taskId: string; errorCode: string }
  | { type: "task.cancelled"; taskId: string };
```

Do not expose raw secrets, full environment variables, or sensitive
provider payloads in events.

## 12. Database design for cloud version

Use PostgreSQL. This is a logical starting schema; refine constraints
and indexes during implementation.

### `users`

-   `id`
-   `email`
-   `password_hash` or external identity subject
-   `created_at`
-   `updated_at`

### `projects`

-   `id`
-   `user_id`
-   `name`
-   `created_at`
-   `updated_at`

### `repositories`

-   `id`
-   `project_id`
-   `provider`
-   `external_repository_id`
-   `full_name`
-   `default_branch`
-   `installation_or_connection_id`
-   `created_at`
-   `updated_at`

Do not store long-lived plaintext access tokens in this table. Store
references to encrypted secret material or a secure credential vault.

### `tasks`

-   `id`
-   `project_id`
-   `repository_id`
-   `created_by`
-   `task_prompt`
-   `base_branch`
-   `status`
-   `execution_mode`
-   `worker_id`
-   `workspace_id`
-   `max_steps`
-   `timeout_seconds`
-   `started_at`
-   `completed_at`
-   `failure_code`
-   `failure_message`
-   `created_at`
-   `updated_at`

### `task_events`

-   `id`
-   `task_id`
-   `sequence_number`
-   `event_type`
-   `payload_json`
-   `created_at`

Unique constraint: `(task_id, sequence_number)`.

### `approvals`

-   `id`
-   `task_id`
-   `action_type`
-   `action_summary`
-   `tool_call_json`
-   `status` (`PENDING`, `APPROVED`, `REJECTED`, `EXPIRED`)
-   `requested_at`
-   `responded_at`
-   `responded_by`

### `task_artifacts`

-   `id`
-   `task_id`
-   `artifact_type` (`DIFF`, `LOG`, `REPORT`, etc.)
-   `storage_key`
-   `content_hash`
-   `size_bytes`
-   `created_at`

### Database requirements

-   Enforce ownership/tenant authorization in every query.
-   Index tasks by `(project_id, created_at)` and
    `(status, created_at)`.
-   Index task events by `(task_id, sequence_number)`.
-   Use transactions for task creation plus associated records where
    needed.
-   Make task state transitions concurrency-safe.
-   Use idempotency keys for task creation and external side effects.
-   Define data retention and cleanup policies.

## 13. Queue and worker reliability

Use BullMQ + Redis for asynchronous task dispatch.

Requirements: - Queue payload contains identifiers and validated
execution parameters, not repository secrets. - Worker reloads
authoritative task state from PostgreSQL. - Jobs are idempotent. - Set
bounded attempts and exponential backoff for transient infrastructure
failures. - Do not blindly retry a task after it has already performed
external side effects. - Support cancellation checks between tool
executions and before expensive operations. - Persist progress/events so
a dashboard can recover after reconnecting. - Use worker concurrency
limits. - Add task timeout and stale-worker detection. - Clean up
workspaces in `finally`/termination handling. - Handle duplicate
delivery safely. - Distinguish retryable infrastructure errors from
non-retryable task/model/policy errors.

A queue job being marked completed is not the same as the coding task
being completed. The database task state is authoritative.

## 14. Dashboard specification

Build only after the cloud API and worker lifecycle are functional.

### Main screens

**A. Projects** - List projects. - Show connected repositories. -
Create/select project.

**B. Repository detail** - Repository name and default branch. -
Available branches. - Recent task history. - Start new task.

**C. New task** - Repository and branch selection. - Natural-language
task prompt. - Execution mode. - Configurable limits within
server-enforced bounds. - Submit task.

**D. Task execution** - Task state and elapsed time. - Current stage. -
Ordered event timeline. - Tool activity and redacted output. - Approval
requests. - Cancel action.

**E. Task result** - Summary. - Files changed. - Diff viewer. -
Verification results. - Failure details. - Follow-up task action. -
Create-PR action only when explicitly authorized.

### UI requirements

-   Clear state labels: queued, running, awaiting approval, completed,
    failed, cancelled, timed out.
-   Reconnectable event stream.
-   Loading, empty, and error states.
-   Do not display secrets.
-   Render model output as untrusted text; sanitize Markdown/HTML.
-   Diff view must distinguish additions/deletions.
-   User must be able to tell which commands ran and which tests were
    actually executed.

## 15. Testing strategy

Testing is a core product feature, not a final polish step.

### Unit tests

-   Tool argument validation.
-   Path normalization and traversal rejection.
-   Ignore/secret-file filtering.
-   Policy decisions.
-   Approval state transitions.
-   Agent step and budget limits.
-   Provider response normalization.
-   Task state machine.
-   Event serialization.
-   Diff/result generation.

### Integration tests

-   Agent reads a fixture repository.
-   Agent creates/modifies a file through tools.
-   Agent executes a permitted command.
-   Agent handles non-zero exit codes.
-   Agent recovers from malformed tool arguments.
-   Agent stops on max steps.
-   Agent respects approval denial.
-   Agent does not read files outside the workspace.
-   Existing user changes remain intact.

### End-to-end fixture tasks

Create small deterministic fixture repositories with tasks such as: 1.
Add a function and unit test. 2. Fix a known bug. 3. Add an API endpoint
following existing conventions. 4. Update documentation. 5. Diagnose a
failing test without changing unrelated files.

Do not make all tests depend on a live LLM. Use mocked LLM responses for
deterministic core tests. Keep a small optional evaluation suite against
a real provider.

### Cloud tests

-   API authorization and tenant isolation.
-   Duplicate task submission/idempotency.
-   Worker retry behavior.
-   Worker crash and stale-task recovery.
-   Cancellation.
-   Approval round trip.
-   Workspace isolation and cleanup.
-   Event ordering and reconnect.
-   Artifact access control.
-   SSRF/private-network protections.

## 16. Evaluation and quality metrics

Measure the agent rather than relying on impressive demos.

Track: - Task success rate on a fixed benchmark set. - Test pass rate
after agent changes. - Percentage of tasks that modify only relevant
files. - Number of tool calls per task. - Average task duration. - Model
token usage and estimated cost. - Retry count. - Approval frequency. -
Invalid tool-call rate. - Failure categories. - Regression rate.

Create a benchmark set of 10--20 small repository tasks initially.
Record task prompt, starting repository commit, expected behavior,
required tests, and evaluation outcome.

Do not claim a success rate without specifying the benchmark size,
model, configuration, and evaluation method.

## 17. Observability and operations

### Structured logs

Include: - `taskId` - `userId` (cloud only; avoid personal data in
logs) - `workerId` - `step` - `toolName` - `durationMs` - `status` -
`errorCode`

Never log API keys, credentials, environment dumps, or secret file
contents.

### Metrics to add in cloud phase

-   Queue wait time.
-   Active workers.
-   Task duration.
-   Task success/failure count.
-   Workspace provisioning time.
-   LLM latency and token usage.
-   Tool execution duration.
-   Approval wait time.
-   Worker crash/retry count.

Add OpenTelemetry tracing once the API, queue, and worker exist.
Propagate a task correlation ID across services.

## 18. Phased delivery roadmap

### Phase 0 --- Engineering foundation

**Goal:** Establish a clean TypeScript project and architecture.

Deliverables: - pnpm workspace or a simple package structure. -
TypeScript strict mode. - Lint/format/test scripts. - Environment
configuration validation. - Typed errors and logger. - Basic CI. -
Architecture decision record explaining the shared-core design.

Acceptance: - `pnpm lint`, `pnpm typecheck`, and `pnpm test` run
successfully. - No API keys committed. - Project structure is
documented.

### Phase 1 --- Repository-aware CLI

**Goal:** Build a CLI that can inspect a repository and answer questions
about its structure.

Deliverables: - `agent inspect` - `agent` interactive terminal entry
point with a basic read-only natural-language Q&A loop. - Repository root
detection. - File listing with ignore rules. - README/package manifest
discovery. - Git status. - Safe `read_file`, `search_code`, `list_files`.
- Basic provider adapter. - Task prompt and context assembly. - Clear
interactive help and exit behavior.

Acceptance: - Agent can explain a small fixture repository using actual
inspected files. - User can ask follow-up questions in one interactive
session. - It does not read ignored or secret files. - Path traversal tests
pass. - The README clearly labels the interactive interface as implemented
only after it works end to end.

### Phase 2 --- Tool-calling agent loop

**Goal:** Let the model choose and execute tools.

Deliverables: - Tool registry. - Zod validation. - Structured LLM
response normalization. - Bounded execution loop. - Tool result
messages. - Step/time/token limits. - Error handling and structured
trace.

Acceptance: - Model can inspect files through tools. - Interactive chat
and one-shot tasks use the same agent loop. - User can provide arbitrary
natural-language task instructions rather than choosing from a fixed task
catalogue. - Invalid tool arguments are rejected safely. - Loop stops on
final response or configured limits. - Tool execution is observable.

### Phase 3 --- Code editing and verification

**Goal:** Make safe, verifiable changes.

Deliverables: - `write_file` and/or `apply_patch`. - Git diff. -
Dirty-working-tree warning. - Plan-before-edit workflow. - Approval for
risky commands. - Controlled command runner. - Test/typecheck/build
detection. - Final report.

Acceptance: - Agent completes at least three fixture coding tasks. - It
can show exact changed files and diff. - It reports test outcomes
truthfully. - It does not overwrite unrelated existing changes.

### Phase 4 --- Reliable local agent

**Goal:** Make the CLI resumable and robust.

Deliverables: - Persistent task history. - `history`, `show`, `diff`,
and `resume` where feasible. - Cancellation. - Retry policy. - Better
context compaction. - Global `instructions.md` and project `AGENTS.md`
resolution with documented precedence. - Initial user-defined skill format
and discovery (`SKILL.md`, global and project scopes). - Skill list/show/
create/remove commands and natural-language skill drafting with explicit
save confirmation. - Configurable policies. - More comprehensive tests
and benchmark set.

Acceptance: - A task can survive a CLI restart if its state is safely
resumable. - Repeated execution does not silently duplicate destructive
actions. - Limits and approval state are persisted. - Global and project
instructions are loaded predictably and cannot bypass safety policy. - A
user can create, inspect, select, and remove a simple text-based skill. -
Skills are loaded selectively, are traceable in task history, and cannot
execute bundled scripts in this phase. - Failure modes are documented.

### Phase 5 --- Cloud control plane

**Goal:** Create tasks remotely without executing them in the HTTP
process.

Deliverables: - API application. - PostgreSQL schema and migrations. -
Authentication/authorization. - Project and repository records. - Task
creation/status APIs. - BullMQ queue integration. - Typed task events. -
API integration tests.

Acceptance: - User can create and query a task. - Task is persisted
before queue dispatch. - Duplicate requests are handled idempotently. -
Tenant isolation tests pass.

### Phase 6 --- Isolated cloud execution

**Goal:** Execute the shared agent core in a disposable workspace.

Deliverables: - Worker application. - Docker-based workspace
provisioner. - Git checkout and branch handling. - Workspace adapter. -
Command policy for cloud. - Event publishing. - Cancellation and
timeout. - Diff/report artifacts. - Workspace cleanup.

Acceptance: - A cloud task can clone a test repository, modify it, run
tests, persist results, and clean up. - One task cannot access another
task's workspace. - Worker restart/retry behavior is safe. - No
privileged container execution.

### Phase 7 --- Live progress and approvals

**Goal:** Make cloud tasks inspectable and controllable.

Deliverables: - SSE event endpoint. - Approval request/response
workflow. - Cancellation endpoint. - Reconnectable event history. -
Redacted logs. - Task timeline.

Acceptance: - User sees progress without polling. - Approval pauses
execution and resumes only after a valid decision. - Reconnecting
clients recover missed events. - Cancellation is honored at safe
checkpoints.

### Phase 8 --- Web dashboard and Git integration

**Goal:** Provide a usable product interface.

Deliverables: - React dashboard. - Project/repository screens. - Task
creation. - Live execution screen. - Diff and verification result
screen. - Git provider connection. - Branch push and PR creation behind
explicit authorization.

Acceptance: - User can submit, monitor, approve, cancel, and review a
task through the browser. - Every external Git side effect is authorized
and audited. - Access control is enforced server-side.

### Phase 9 --- Hardening and portfolio release

**Goal:** Demonstrate production-minded engineering.

Deliverables: - Threat model. - Load and failure tests. - Evaluation
benchmark results. - Architecture diagrams. - Demo video. - Deployment
guide. - Cost/latency measurements. - Known limitations and roadmap.

Acceptance: - Fresh developer can run the project from documented
instructions. - Demo shows a real task from prompt to verified diff. -
Benchmark methodology and limitations are transparent. - No known
critical path traversal, tenant isolation, or workspace isolation
defects.

## 19. Suggested implementation order inside the first CLI

Implement in this order. Keep each step small and test it before
continuing.

1.  Initialize TypeScript project and scripts.
2.  Build config loader and typed errors.
3.  Implement repository root detection.
4.  Implement ignore-aware file listing.
5.  Implement safe file reading.
6.  Implement code search.
7.  Implement Git status and diff.
8.  Define LLM provider interface.
9.  Implement one provider adapter.
10. Define tool schemas and registry.
11. Build a simple agent loop with mocked provider.
12. Add real model tool calling.
13. Add planning output.
14. Add safe file editing.
15. Add command execution policy.
16. Add approvals.
17. Add verification.
18. Add task persistence and history.
19. Build fixture tasks and evaluation tests.
20. Add the interactive terminal conversation loop using the same core
    task and agent interfaces.
21. Add global and project instruction loading with precedence tests.
22. Define and validate the initial `SKILL.md` format.
23. Implement skill discovery, explicit selection, and selective loading.
24. Add skill drafting and save confirmation, then list/show/remove UX.
25. Refactor only where reuse is demonstrated.

## Learning-first implementation contract

This project is being built as a deliberate learning exercise. The developer wants to understand agent systems deeply and become capable of designing and implementing them independently. The coding agent is a mentor and implementation partner, not a code-dumping service.

The coding agent must follow these rules:

1. **Teach before implementing:** Explain the problem a component solves, its architectural role, and key design choices before building it.
2. **Work in small milestones:** Implement one small, testable milestone at a time. Do not generate an entire phase or repository in one response.
3. **Explain execution flow:** Trace how data enters, which module handles it, what it returns, and how errors are handled.
4. **Explain trade-offs:** Briefly compare reasonable alternatives and explain why the selected approach fits this project.
5. **Avoid blind copy-paste:** Prefer guided implementation and small examples. When practical, ask the developer to attempt a small piece or predict behavior before revealing a complete solution.
6. **Review understanding:** After a major concept or milestone, ask a short question or give a small exercise. Do not turn every response into a quiz.
7. **Teach through tests:** Explain what important tests prove, including edge cases and failure behavior.
8. **Debug collaboratively:** Examine evidence and narrow down causes instead of replacing large sections of code without explanation.
9. **Keep the developer in control:** Present plans and relevant files before substantial changes. Ask for approval when requested or when a milestone has meaningful architectural consequences.
10. **Be honest about generated code:** Identify assumptions, unverified behavior, security limitations, and what must be tested locally.
11. **Avoid unnecessary abstraction:** Do not add complex patterns or dependencies without a concrete reason.
12. **Build transferable understanding:** The developer should be able to explain and reimplement the agent loop, tool system, context flow, safety model, and cloud execution architecture independently.

The goal is not merely to finish the repository. The goal is for the developer to understand why the system works and become able to build similar systems independently.

## 20. Engineering standards

-   TypeScript strict mode.
-   Avoid `any`; use `unknown` and validate.
-   Keep provider SDK types at adapter boundaries.
-   Validate every external/model input.
-   Use dependency injection for workspace, storage, LLM, and event
    interfaces.
-   Keep tool implementations small and independently testable.
-   Use typed domain errors.
-   Add tests for security boundaries.
-   Use migrations for cloud database changes.
-   Use transactions for multi-record state changes.
-   Use structured logging.
-   Document architectural decisions.
-   Never commit secrets or local `.env` files.
-   Do not over-engineer future cloud concerns into the first CLI
    release.

## 21. Definition of done

A phase is done only when: - Its acceptance criteria pass. - Tests cover
normal and failure paths. - Security boundaries relevant to that phase
are tested. - Documentation is updated. - No critical lint/type errors
remain. - A working demonstration exists. - Limitations are recorded.

A task is not done merely because code compiles. A coding-agent task is
done when its intended behavior is implemented, relevant verification
has been run, changes are reviewable, and the report accurately
describes what happened.

------------------------------------------------------------------------

# Part II --- Repository README.md

The following section is intended to become the repository's root
`README.md`. Keep it updated as implementation progresses; do not claim
future phases are implemented.

# AI Coding Agent

An extensible, TypeScript-first AI coding agent that developers can chat
with in a terminal, customize with their own instructions and reusable
skills, and use to understand repositories, plan engineering work, modify
code through controlled tools, run verification commands, and report
reviewable changes.

The project starts as a local CLI and evolves into a cloud coding-agent
platform with isolated execution workspaces, background workers, task
monitoring, approvals, and Git integration.

## Current status

**Project stage:** Architecture and implementation planning.

Planned development stages:

-   [ ] Repository-aware CLI
-   [ ] Structured tool-calling loop
-   [ ] Code editing and test execution
-   [ ] Safe command execution and approvals
-   [ ] Persistent task history
-   [ ] Interactive terminal chat
-   [ ] Global and project-specific custom instructions
-   [ ] User-defined skills and skill management
-   [ ] Cloud API and PostgreSQL
-   [ ] Queue and worker execution
-   [ ] Isolated Docker workspaces
-   [ ] Live task events and approvals
-   [ ] React dashboard
-   [ ] Git branch and pull-request workflow

Update this checklist only when the corresponding functionality actually
exists and has been tested.

## Why build this?

Most simple LLM coding demos stop after generating code. This project
focuses on the engineering system around code generation:

-   Repository exploration and context selection.
-   Structured tool execution.
-   Controlled file modification.
-   Command execution and verification.
-   Safety policies and human approval.
-   Durable task state and event history.
-   Isolated cloud execution.
-   Evaluation, observability, and failure handling.

The goal is to understand how real agent systems are engineered, not
merely how to call an LLM API.

## Learning-first development approach

This project is being built to learn how agent systems work from the inside—not to copy a finished implementation or blindly accept large blocks of generated code. The developer is learning while building and should understand the purpose, behavior, trade-offs, and failure modes of each major component.

The AI coding assistant used to help build this repository must act as a **mentor and implementation partner**:

- Explain the concept and architectural role before implementing a meaningful component.
- Break work into small milestones that can be understood, run, and tested independently.
- Explain important code paths step by step, including inputs, outputs, state changes, and errors.
- Explain why a design was selected and what alternatives were considered.
- Avoid dumping entire phases or large unexplained codebases at once.
- Encourage the developer to attempt small pieces, make design choices, and reason about expected behavior before showing a complete solution when practical.
- Explain tests and what each test proves; include failure cases and edge cases.
- Debug by examining evidence and narrowing down causes rather than replacing large amounts of code without explanation.
- Ask occasional short questions or provide small exercises to check understanding, without turning every interaction into a quiz.
- Clearly label assumptions, unverified behavior, limitations, and security implications.
- Do not add dependencies or abstractions without a concrete reason.

**Success means more than a working application:** the developer should be able to explain and independently implement the agent loop, tool registry, context management, permission model, verification workflow, and cloud execution architecture. The objective is deep engineering understanding and transferable skill—not copy-pasting code.

## Core capabilities (target)

1.  Accept a natural-language coding task.
2.  Inspect the target repository.
3.  Create an implementation plan.
4.  Read and search relevant files.
5.  Edit files through validated tools.
6.  Run approved commands and tests.
7.  Iterate based on actual tool output.
8.  Enforce execution and resource limits.
9.  Show a diff and verification report.
10. Run the same agent core locally or in a cloud worker.
11. Chat with the agent interactively in the terminal using natural language.
12. Provide global and project-specific instructions that customize its
    behavior.
13. Create, manage, and invoke reusable user-defined skills.

## Architecture

The system is divided into a shared agent core and runtime-specific
adapters.

``` text
                    Shared Agent Core
        ┌─────────────────────────────────────┐
        │ Conversation / Context Manager     │
        │ Instruction Manager                │
        │ Skill Registry / Loader             │
        │ Planner                             │
        │ Agent Loop                          │
        │ Tool Registry                       │
        │ Policy / Approval Engine            │
        │ Budget Controller                   │
        │ Result Builder                      │
        └──────────────────┬──────────────────┘
                           │
              ┌────────────┴─────────────┐
              │                          │
          CLI Runtime                Cloud Worker
              │                          │
        Local Workspace            Isolated Workspace
        Local Task Store            PostgreSQL
        Terminal UI                 BullMQ + Redis
                                    Event Stream
                                         │
                                    Web Dashboard
```

The CLI is the first runtime. Cloud execution reuses the same core
through workspace, storage, event, and approval interfaces.

## Technology stack

  Area                  Technology
  --------------------- ------------------------------------------
  Language              TypeScript
  Runtime               Node.js
  Package manager       pnpm
  CLI                   Commander.js
  Validation            Zod
  LLM                   Provider adapter; one provider initially
  API                   Fastify or Express
  Database              PostgreSQL
  Queue                 BullMQ + Redis
  Workspace isolation   Docker
  Frontend              React + TypeScript
  Testing               Vitest/Jest
  API testing           Supertest or framework injection
  Logging               Pino
  CI                    GitHub Actions

The initial CLI does not require PostgreSQL, Redis, Docker, or the
dashboard. These are introduced in later phases.

### SDK decision: custom agent runtime + official LLM SDK

We will **not** build every low-level API detail from raw HTTP, and we will **not** rely on a full agent framework to orchestrate the initial agent. We will use the official SDK for the chosen LLM provider to communicate with the model, while implementing the agent-system logic ourselves.

We build ourselves: the agent loop, tool registry and dispatch, planning, context management, task state, permission checks, approval workflows, execution limits, verification, event history, and final reporting.

We use existing libraries for well-defined infrastructure tasks such as Zod validation, CLI parsing, database access, queues, and container management. Start with one LLM provider; add more only when the abstraction is proven useful.

This approach keeps the project educational and gives the developer direct experience with the important internals without wasting time reimplementing routine SDK functionality.

## Repository structure

``` text
ai-coding-agent/
├── apps/
│   ├── cli/
│   ├── api/
│   ├── worker/
│   └── web/
├── packages/
│   ├── agent-core/
│   ├── llm/
│   ├── tools/
│   ├── workspace/
│   ├── execution/
│   ├── context/
│   ├── storage/
│   ├── events/
│   ├── shared/
│   └── config/
├── docs/
├── examples/
├── scripts/
├── tests/
├── .env.example
├── pnpm-workspace.yaml
└── README.md
```

Directories will be added as their responsibilities become necessary.

## CLI usage (target interface)

``` bash
# Start an interactive chat session in the current repository
agent

# Run a one-shot coding task
agent run "Add pagination to the users endpoint"

# Inspect a repository
agent inspect

# View task history and diffs
agent history
agent diff <task-id>

# Manage custom skills
agent skills list
agent skills create
agent skills show <skill-name>
```

Inside interactive mode, users can ask questions and give their own
natural-language instructions, for example: "Explain the authentication
flow", "Refactor this handler but do not change the public API", or "Use my
express-api skill to add an endpoint". The exact slash commands and skill
management commands will be documented as they are implemented.

These commands describe the intended interface. A command should be
documented as available only after it has been implemented.

## Getting started

The CLI is being developed. Published installation instructions will be
added here when the first release is available. The intended end-user
experience is:

1. Install the published CLI package globally.
2. Open a terminal in the Git repository you want the agent to work on.
3. Start the agent.
4. On first launch, choose a supported model provider and model, then
   enter your own provider API key.
5. Start an interactive session with `agent`, or submit a one-shot task
   with `agent run "..."`.
6. Ask questions, provide follow-up instructions, and review the agent's
   plan and requested actions.

The planned installation command will follow this pattern (the package
name is not finalized and this is not an executable command yet):

``` bash
npm install -g <published-package-name>
```

Then, from a project repository:

``` bash
cd path/to/your-project
agent
```

Do not clone this product's source repository or install its development
dependencies to use a published release.

### Requirements

- Node.js current LTS, if required by the published package.
- Git.
- An API key for one of the providers supported by the installed release.

The final installation command and runtime requirements will be documented
when the CLI is packaged and published.

## Configuration

The CLI is designed around **bring your own key (BYOK)**. During first-run
setup, users will choose a supported provider and model and supply their
own API key. Users pay their selected provider directly for model usage.

Credentials will be stored in the user's local application configuration,
outside the repository being edited. The CLI must not place API keys in the
target project's `.env`, source files, Git history, logs, or model-visible
repository context.

The per-user configuration area will also support optional global
`instructions.md` and `skills/` content. A repository may contain
`AGENTS.md` for project instructions and `.agent/skills/` for project-level
skills. These customize the agent's workflow but never override product
safety rules, tool permissions, workspace boundaries, or approval gates.

Advanced users and CI environments may configure the CLI through
environment variables:

``` env
LLM_PROVIDER=openai
LLM_API_KEY=
LLM_MODEL=
AGENT_MAX_STEPS=20
AGENT_MAX_RUNTIME_SECONDS=900
AGENT_MAX_TOOL_OUTPUT_CHARS=20000
AGENT_APPROVAL_MODE=confirm-risky
AGENT_LOG_LEVEL=info
```

Only providers and models that support the tool-calling and structured
response capabilities required by the agent will be listed as supported.
Provider and model options will expand incrementally; compatibility with
every model is not promised.

Configuration names and supported values must match the implementation.
Validate configuration at startup and fail with a clear message if required
values are missing.

## How the agent works

1.  **Inspect:** Identify repository root, project metadata,
    instructions, Git state, and relevant files.
2.  **Plan:** Create a structured implementation plan.
3.  **Select tools:** The model requests a tool using a defined schema.
4.  **Validate:** The application validates arguments and checks
    permissions.
5.  **Execute:** The runtime executes the tool inside the allowed
    workspace.
6.  **Observe:** Tool output is added to task context and recorded.
7.  **Iterate:** The agent uses actual results to decide the next step.
8.  **Verify:** Run relevant tests, type checks, lint, or build
    commands.
9.  **Report:** Present summary, changed files, diff, and verification
    status.

In interactive mode, users can continue the conversation with follow-up
questions and new instructions. Global and project instruction files add
persistent preferences, while user-defined skills provide reusable task
workflows. Skills are discovered selectively and loaded when relevant or
explicitly requested.

The model does not directly access the filesystem or shell. It requests
actions through the tool layer. User instructions and skill content do not
bypass tool validation, permission checks, or approval requirements.

## Security & Execution Safety

The agent follows a controlled execution approach to minimize
risks associated with AI-generated commands and file operations.

Current safety measures:
- Restrict file operations to the selected project workspace.
-   Secret files are excluded from repository context by default.
-   Tool arguments are schema-validated.
- Require user confirmation before destructive operations.
- Avoid unnecessary exposure of environment variables and API keys.
- Prevent unnecessary execution with elevated privileges.
- Centralize tool permissions and command execution within
  the Agent Runtime.
- Secrets are not copied into model context.
-   Skills do not execute bundled scripts in the initial release.
-   Git pushes and pull requests require explicit authorization.

Future improvements:
- Isolated execution environments using Docker.
- Resource and network restrictions.
- Dedicated sandbox environments for cloud-based workers.

## Testing

The project will use: - Unit tests for tools, policies, path safety,
budgets, and state transitions. - Integration tests with fixture
repositories. - Mocked LLM responses for deterministic agent-loop
tests. - Optional live-provider evaluation tests. - Cloud tests for
tenant isolation, queue reliability, cancellation, approvals, and
workspace cleanup.

The evaluation suite will track task success, test pass rate, irrelevant
file changes, tool calls, latency, token usage, and failure categories.

## Development roadmap

  Phase   Outcome
  ------- ----------------------------------------------
  0       TypeScript foundation and CI
  1       Repository-aware CLI
  2       Structured tool-calling loop
  3       Editing, command execution, and verification
  4       Reliable local agent, task history, custom instructions, and
          initial user-defined skills
  5       Cloud API, database, and queue
  6       Isolated cloud worker
  7       Events, approvals, and cancellation
  8       Dashboard and Git integration
  9       Hardening, evaluation, and portfolio release

Complete the CLI before building cloud infrastructure.

## Engineering documentation

As the project grows, maintain:

-   `docs/architecture.md` --- system components and boundaries.
-   `docs/threat-model.md` --- assets, trust boundaries, threats,
    mitigations.
-   `docs/tool-contracts.md` --- tool schemas, risk levels, and
    behavior.
-   `docs/execution-lifecycle.md` --- task state machine and recovery.
-   `docs/decisions/` --- architecture decision records.

## Project principles

-   Build a working vertical slice before adding infrastructure.
-   Prefer explicit interfaces over tightly coupled modules.
-   Keep the agent core runtime-independent.
-   Validate all model-generated tool arguments.
-   Make execution bounded and observable.
-   Test failure and security paths, not only happy paths.
-   Do not claim functionality or benchmark results that have not been
    demonstrated.
-   Keep the README honest about what is implemented.
-   Build for understanding: explain, implement, test, and review each milestone rather than blindly copying generated code.
-   Use an official LLM SDK for provider communication, but own the agent orchestration and core runtime.
-   Treat interactive chat, custom instructions, and user-defined skills as first-class product capabilities; implement them in staged, security-bounded milestones.

## Ownership and licensing

This is a proprietary product. The source repository is private, and
distribution of released CLI packages is controlled by the product owner.
No open-source contribution workflow is provided. Formal end-user terms
and proprietary licensing notices will be added before external release.

## Disclaimer

This is an engineering project and experimental coding assistant. It
does not replace human code review. Generated changes must be inspected
and tested before use, especially in production systems.
