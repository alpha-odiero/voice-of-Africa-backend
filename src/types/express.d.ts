import type { AuthenticatedUser } from "./index";

declare global {
  namespace Express {
    interface Request {
      /** Set by the `authenticate` middleware when a valid access token is presented. */
      user?: AuthenticatedUser;
      /**
       * Set by the `validate` middleware when a query string is validated.
       * `req.query` itself is getter-only in Express 5 and cannot be replaced.
       */
      validatedQuery?: unknown;
    }
  }
}

export {};
