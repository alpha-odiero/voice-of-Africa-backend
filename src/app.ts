import path from "node:path";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { swaggerSpec, swaggerUi } from "./config/swagger";
import { corsOrigins, env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { generalLimiter } from "./middleware/rateLimiter";
import { requestLogger } from "./middleware/requestLogger";
import apiRoutes from "./routes";
import { sendSuccess } from "./utils/ApiResponse";

const app = express();

const apiPrefix = `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}`;

// --- Global security & parsing --------------------------------------------------
app.disable("x-powered-by");
if (env.TRUST_PROXY) {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(
  cors({
    origin: corsOrigins.includes("*") ? true : corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.use(requestLogger);
app.use(generalLimiter);

// Serve locally-stored uploads so Media URLs (uploads/<file>) resolve publicly.
app.use(`/${env.UPLOAD_DIR}`, express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)));

// --- Routes ---------------------------------------------------------------------
app.get("/", (_req, res) => {
  sendSuccess(res, "Voices of Africa API", {
    name: "voices-of-africa-backend",
    version: "1.0.0",
    docs: `${apiPrefix}/docs`,
    health: `${apiPrefix}/health`,
  });
});

app.use(apiPrefix, apiRoutes);
app.use(`${apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- Error handling -------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

export default app;
