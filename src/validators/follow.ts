import { z } from "zod";

/** Path param: a user id (UUID) or username. */
export const userIdentifierParamsSchema = z.object({
  id: z.string().trim().min(1, "Identifier is required").max(50),
});

export const followTargetParamsSchema = z.object({
  id: z.string().trim().min(1, "Identifier is required").max(50),
});
