/**
 * Winston logger.
 *
 * - Development: pretty, colourised console output.
 * - Production: structured JSON to stdout plus rotating file transports for
 *   `error.log` and `combined.log`.
 */
import { mkdirSync } from "node:fs";
import winston from "winston";
import { env } from "./env";

const { combine, timestamp, errors, json, colorize, printf } = winston.format;

mkdirSync("logs", { recursive: true });

const consoleFormat = printf(({ level, message, timestamp: ts, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `${ts} [${level}]: ${message}${metaStr}${stack ? `\n${stack}` : ""}`;
});

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: combine(errors({ stack: true }), timestamp(), json()),
  transports: [
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: "logs/combined.log",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

if (env.NODE_ENV === "production") {
  logger.add(new winston.transports.Console());
} else {
  logger.add(
    new winston.transports.Console({
      format: combine(colorize(), timestamp(), consoleFormat),
    })
  );
}

/** Creates a logger pre-bound with metadata (e.g. a module or request id). */
export function childLogger(meta: Record<string, unknown>): winston.Logger {
  return logger.child(meta);
}
