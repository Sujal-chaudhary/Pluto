import { describe, expect, it } from "vitest";
import { createLogger } from "./logger.js";

// Tiny fake output stream so tests can inspect what pino logs
// instead of printing to the terminal.
function createMemoryStream() {
  const lines: string[] = [];

  return {
    stream: {
      write(chunk: string): void {
        lines.push(chunk);
      }
    },
    getLogs(): Array<Record<string, unknown>> {
      return lines.map((line) => JSON.parse(line) as Record<string, unknown>);
    }
  };
}

describe("createLogger", () => {
  it("writes structured JSON logs with message and metadata", () => {
    const memory = createMemoryStream();
    const logger = createLogger({ stream: memory.stream });

    logger.info({ tool: "read_file", durationMs: 12 }, "Tool completed");

    const logs = memory.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      level: 30,
      tool: "read_file",
      durationMs: 12,
      msg: "Tool completed"
    });
  });

  it("hides logs below the configured log level", () => {
    const memory = createMemoryStream();
    const logger = createLogger({ level: "warn", stream: memory.stream });

    logger.debug("debug message");
    logger.info("info message");
    logger.warn("warn message");

    const logs = memory.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      level: 40,
      msg: "warn message"
    });
  });

  it("redacts top-level and nested secret fields", () => {
    const memory = createMemoryStream();
    const logger = createLogger({ stream: memory.stream });

    logger.info(
      {
        apiKey: "sk-top-secret",
        LLM_API_KEY: "sk-env-secret",
        config: {
          token: "tok-nested",
          authorization: "Bearer abc",
          password: "pw-123",
          secret: "shh"
        },
        safeField: "visible"
      },
      "Config loaded"
    );

    const logs = memory.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      apiKey: "[REDACTED]",
      LLM_API_KEY: "[REDACTED]",
      config: {
        token: "[REDACTED]",
        authorization: "[REDACTED]",
        password: "[REDACTED]",
        secret: "[REDACTED]"
      },
      safeField: "visible",
      msg: "Config loaded"
    });
  });
});

