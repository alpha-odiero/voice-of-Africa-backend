import type { Request, Response } from "express";
import type { MediaType } from "../../generated/prisma/enums";
import { HTTP_STATUS, USER_ROLES } from "../constants";
import { uploadService } from "../services/upload.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

function purposeFromPath(req: Request): MediaType {
  if (req.path.includes("avatar")) return "PROFILE_IMAGE";
  if (req.path.includes("cover")) return "STORY_COVER";
  return "GENERIC";
}

/** Upload endpoints (multer stores files in memory before uploadService persists). */
export const uploadController = {
  /** POST /uploads[/image|/avatar|/cover] — upload a single image. */
  image: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No file uploaded", HTTP_STATUS.BAD_REQUEST);
    }
    const media = await uploadService.store(
      {
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
      req.user!.id,
      { purpose: purposeFromPath(req) }
    );
    sendSuccess(res, "File uploaded", { media });
  }),

  /** DELETE /uploads/:id — soft-delete media (owner or admin). */
  remove: asyncHandler(async (req: Request, res: Response) => {
    const isAdmin = req.user!.roles.includes(USER_ROLES.ADMIN);
    await uploadService.remove((req.params as { id: string }).id, req.user!.id, isAdmin);
    sendSuccess(res, "Media deleted", {});
  }),
};
