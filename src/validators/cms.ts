import { z } from "zod";

export const cmsPageParamsSchema = z.object({
  slug: z.string().trim().min(1, "Slug is required").max(200),
});

export const updateCmsPageSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    content: z.string().min(1).optional(),
    published: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const cmsSettingBodySchema = z.object({
  key: z.enum(["cms.navigation", "cms.settings", "cms.homepage"]),
  value: z.unknown(),
});
