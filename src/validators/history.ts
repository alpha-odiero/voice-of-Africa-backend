import { z } from "zod";
import { uuidSchema } from "./common";

export const historyIdParamsSchema = z.object({ id: uuidSchema });

export const historyStoryParamsSchema = z.object({ storyId: uuidSchema });
