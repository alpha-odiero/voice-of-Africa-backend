import { z } from "zod";
import { uuidSchema } from "./common";

export const createWriterApplicationSchema = z.object({
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more about yourself (at least 10 characters)")
    .max(5000, "Message must be at most 5000 characters"),
  portfolioUrl: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .max(2048, "URL must be at most 2048 characters")
    .optional()
    .or(z.literal("")),
});

export const writerApplicationIdParamsSchema = z.object({ id: uuidSchema });

export const listWriterApplicationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  search: z.string().trim().max(200).optional(),
});

export const reviewWriterApplicationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  feedback: z.string().trim().min(1).max(2000).optional(),
});

export const writerApplicationDecisionSchema = z.object({
  feedback: z.string().trim().min(1).max(2000).optional(),
});
