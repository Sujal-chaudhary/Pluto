import { describe, expect, it } from "vitest";
import { PlutoError } from "@pluto/shared";
import { loadConfig } from "./config.js";

describe("loadConfig", () => {
  it("loads required values and applies safe defaults", () => {
    const config = loadConfig({
      LLM_API_KEY: "sk-test-key",
      LLM_MODEL: "gpt-4.1"
    });

    expect(config).toEqual({
      llm: {
        provider: "openai",
        apiKey: "sk-test-key",
        model: "gpt-4.1"
      },
      agent: {
        maxSteps: 20,
        maxRuntimeSeconds: 900,
        maxToolOutputChars: 20000,
        approvalMode: "confirm-risky",
        logLevel: "info"
      }
    });
  });

  it("coerces numeric env strings and trims whitespace", () => {
    const config = loadConfig({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "  sk-test-key  ",
      LLM_MODEL: "  gpt-4.1  ",
      AGENT_MAX_STEPS: "35",
      AGENT_MAX_RUNTIME_SECONDS: "300",
      AGENT_MAX_TOOL_OUTPUT_CHARS: "10000",
      AGENT_APPROVAL_MODE: "confirm-all",
      AGENT_LOG_LEVEL: "debug"
    });

    expect(config.llm.apiKey).toBe("sk-test-key");
    expect(config.llm.model).toBe("gpt-4.1");
    expect(config.agent.maxSteps).toBe(35);
    expect(config.agent.maxRuntimeSeconds).toBe(300);
    expect(config.agent.maxToolOutputChars).toBe(10000);
    expect(config.agent.approvalMode).toBe("confirm-all");
    expect(config.agent.logLevel).toBe("debug");
  });

  it("throws a non-retryable PlutoError when required fields are missing", () => {
    try {
      loadConfig({});
      expect.unreachable("Expected loadConfig to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(PlutoError);
      if (err instanceof PlutoError) {
        expect(err.code).toBe("CONFIG_INVALID");
        expect(err.retryable).toBe(false);
        expect(err.message).toContain("LLM_API_KEY");
        expect(err.message).toContain("LLM_MODEL");
      }
    }
  });

  it("rejects out-of-bounds values and never leaks LLM_API_KEY in errors", () => {
    const secretKey = "sk-never-leak-this-secret";

    try {
      loadConfig({
        LLM_API_KEY: secretKey,
        LLM_MODEL: "gpt-4.1",
        AGENT_MAX_STEPS: "0"
      });
      expect.unreachable("Expected loadConfig to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(PlutoError);
      if (err instanceof PlutoError) {
        expect(err.code).toBe("CONFIG_INVALID");
        expect(err.message).not.toContain(secretKey);
        expect(JSON.stringify(err.details)).not.toContain(secretKey);
      }
    }
  });
});
