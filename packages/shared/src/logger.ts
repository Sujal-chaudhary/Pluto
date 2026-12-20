// type tells TypeScript "only use these for type checking—remove them when compiling to JS.
import pino, { type DestinationStream, type Logger } from "pino";

//1. allowed log levels (Union Type - catches typos)
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal" | "silent";

// 2. Fields whose values will automatically be replaced with "[REDACTED]"
export const REDACTED_PATHS: readonly string[] = [
    "apiKey",
    "*.apiKey", // for (config.apiKey)
    "LLM_API_KEY",
    "*.LLM_API_KEY",
    "token",
    "*.token",
    "authorization",
    "*.authorization",
    "password",
    "*.password",
    "secret",
    "*.secret"
];

// 3. Helper function to create a configured Pluto logger
export function createLogger(
    options: { level?: LogLevel; stream?: DestinationStream } = {}
): Logger {
    const pinoOptions: pino.LoggerOptions = {
        level: options.level ?? "info",
        redact: {
            paths: [...REDACTED_PATHS],
            censor: "[REDACTED]"
        }
    };

    if (options.stream !== undefined) {
        return pino(pinoOptions, options.stream);
    }

    return pino(pinoOptions);
}

/* 
options: CreateLoggerOptions = {}
The = {} means you can call createLogger() with no arguments at all, and it safely uses defaults (level: "info", prints to terminal).

One important limitation to know: Redaction only hides object fields like logger.info({ apiKey: "sk-123" }, "hi"). It does not scan plain text strings like logger.info("my key is sk-123"). So always pass data inside the { ... } object, never glued into the message string
*/
