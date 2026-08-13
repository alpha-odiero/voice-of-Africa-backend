import app from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { validateEmailConfiguration } from "./emails/mailer";

const port = env.PORT;

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
    logger.info("Database connection established");
    validateEmailConfiguration();

    const server = app.listen(port, () => {
      logger.info(`API listening on http://localhost:${port}`);
      logger.info(`API docs: http://localhost:${port}/api/${env.API_VERSION}/docs`);
    });

    const shutdown = (signal: string): void => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
      // Force-exit if graceful shutdown hangs.
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    logger.error("Failed to start server", {
      error: err instanceof Error ? err.message : err,
    });
    process.exit(1);
  }
}

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", { error: err.message, stack: err.stack });
  process.exit(1);
});

void bootstrap();
