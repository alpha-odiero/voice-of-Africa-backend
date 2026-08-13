import { z } from "zod";
import { paginationQuerySchema } from "./pagination";

export const analyticsQuerySchema = paginationQuerySchema
  .omit({ page: true })
  .extend({
    days: z.coerce.number().int().min(1).max(365).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  });

export const storyIdParamsSchema = z.object({ id: z.uuid("Invalid story id") });
