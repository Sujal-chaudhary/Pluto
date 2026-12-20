import { z } from "zod";
import  {PlutoError} from "@pluto/shared";
// 1. Define the runtime validation rules (matches .env.example)
export const envConfigSchema = z.object({
  LLM_PROVIDER: z.enum(["openai"]).default("openai"),
  LLM_API_KEY: z.string().trim().min(1, "LLM_API_KEY is required"),
  LLM_MODEL: z.string().trim().min(1, "LLM_MODEL is required"),
  AGENT_MAX_STEPS: z.coerce.number().int().min(1).max(100).default(20),
  AGENT_MAX_RUNTIME_SECONDS: z.coerce.number().int().min(10).max(3600).default(900),
  AGENT_MAX_TOOL_OUTPUT_CHARS: z.coerce.number().int().min(1000).max(200000).default(20000),
  AGENT_APPROVAL_MODE: z
    .enum(["confirm-all", "confirm-risky", "auto-approve-readonly"])
    .default("confirm-risky"),
  AGENT_LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error", "fatal", "silent"])
    .default("info")
});

// 2. Automatically generate the TypeScript type from the Zod schema!
export type RawEnvConfig = z.infer<typeof envConfigSchema>;

// 3. Clean camelCase config shape used by the rest of Pluto
export interface PlutoConfig {
  readonly llm: {
    readonly provider: RawEnvConfig["LLM_PROVIDER"];
    readonly apiKey: string;
    readonly model: string;
  };
  readonly agent: {
    readonly maxSteps: number;
    readonly maxRuntimeSeconds: number;
    readonly maxToolOutputChars: number;
    readonly approvalMode: RawEnvConfig["AGENT_APPROVAL_MODE"];
    readonly logLevel: RawEnvConfig["AGENT_LOG_LEVEL"];
  };
}

// 4. Parse & validate env variables (accepts a custom `env` object for easy testing)
export function loadConfig(
  env: Record<string, string | undefined> = process.env
): PlutoConfig {
  const result = envConfigSchema.safeParse(env);

  if (!result.success) {
    // Only include field names + messages — NEVER include raw env values (secrets!)
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join(".") || "config"}: ${issue.message}`
    );

    throw new PlutoError(`Invalid configuration: ${issues.join("; ")}`, {
      code: "CONFIG_INVALID",
      retryable: false,
      details: { issues }
    });
  }

  const data = result.data;

  return {
    llm: {
      provider: data.LLM_PROVIDER,
      apiKey: data.LLM_API_KEY,
      model: data.LLM_MODEL
    },
    agent: {
      maxSteps: data.AGENT_MAX_STEPS,
      maxRuntimeSeconds: data.AGENT_MAX_RUNTIME_SECONDS,
      maxToolOutputChars: data.AGENT_MAX_TOOL_OUTPUT_CHARS,
      approvalMode: data.AGENT_APPROVAL_MODE,
      logLevel: data.AGENT_LOG_LEVEL
    }
  };
}








































/* NOTES:-
1. Chaining Rules in z.object({ ... })

Read Zod chains from left to right, like English sentences:-

z.enum(["openai"]).default("openai") → "Must be one of these exact strings ("openai"). If missing (undefined), use "openai"."

z.string().trim().min(1, "LLM_API_KEY is required") → "Must be a string → strip spaces from both ends → must have at least 1 character (otherwise show this custom message)."

z.coerce.number().int().min(1).max(100).default(20) → Why coerce? Because in Node.js, every .env value is a string ("20", not 20). z.coerce.number() automatically converts "20" → 20, then checks it's a whole integer (int()) between 1 and 100, defaulting to 20 if unset.

2. z.infer<typeof envConfigSchema> (The Magic Line):-

z.infer<...> reads all the rules inside it and builds the TypeScript type automatically:
{ LLM_PROVIDER: "openai"; LLM_API_KEY: string; AGENT_MAX_STEPS: number; ... }

Why RawEnvConfig["LLM_PROVIDER"] inside PlutoConfig? In TypeScript, you can look up a single field's type using brackets ["FIELD"] (just like reading a property in JS!).

3. safeParse vs parse

Zod gives you two ways to validate:-

schema.parse(env) — Throws Zod's own ugly raw ZodError if invalid.
schema.safeParse(env) — Never throws! Instead it returns one of two neat objects:-
{ success: true, data: { ... } }
{ success: false, error: { issues: [...] } }

We use safeParse so we can turn Zod's issues into our own clean PlutoError (code: "CONFIG_INVALID", retryable: false) without leaking raw secret values.

*/

