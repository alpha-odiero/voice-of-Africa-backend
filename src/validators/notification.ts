import { z } from "zod";
import { uuidSchema } from "./common";

export const notificationIdParamsSchema = z.object({ id: uuidSchema });

export const updateNotificationPreferencesSchema = z
  .object({
    inAppEnabled: z.boolean().optional(),
    emailEnabled: z.boolean().optional(),
    pushEnabled: z.boolean().optional(),
    commentNotifs: z.boolean().optional(),
    likeNotifs: z.boolean().optional(),
    followNotifs: z.boolean().optional(),
    systemNotifs: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export { paginationQuerySchema } from "./pagination";

export const storyIdParamsSchema = z.object({ storyId: uuidSchema });
