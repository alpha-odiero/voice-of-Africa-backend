import type { Request, Response } from "express";
import type { ListUsersQuery } from "../interfaces/user";
import { userService } from "../services/user.service";
import { sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { HTTP_STATUS } from "../constants";

/**
 * Thin HTTP layer for the Users module. All business logic lives in
 * UserService; controllers only translate requests and responses.
 */
export const userController = {
  /** GET /users/me — the authenticated caller's own profile. */
  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.getMe(req.user!.id);
    sendSuccess(res, "Current user", { user });
  }),

  /** PATCH /users/me — update the caller's own public profile. */
  updateMe: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateMe({ userId: req.user!.id, ...req.body });
    sendSuccess(res, "Profile updated", { user });
  }),

  /** PATCH /users/me/password — change the caller's own password. */
  updatePasswordMe: asyncHandler(async (req: Request, res: Response) => {
    await userService.changeMyPassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword,
      req.user!.sessionId
    );
    sendSuccess(res, "Password changed successfully", {});
  }),

  /** POST /users/me/profile-image — upload and attach the caller's profile image. */
  updateProfileImage: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No file uploaded", HTTP_STATUS.BAD_REQUEST);
    }
    const user = await userService.updateProfileImage(req.user!.id, {
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
    sendSuccess(res, "Profile image updated", { user });
  }),

  /** GET /users/:id — public profile by user id or username. */
  publicProfile: asyncHandler(async (req: Request, res: Response) => {
    const profile = await userService.getPublicProfile((req.params as { id: string }).id);
    sendSuccess(res, "User profile", { profile });
  }),

  /** GET /users/:id/stories — published stories by a user id or username. */
  stories: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await userService.listUserStories(
      (req.params as { id: string }).id,
      page,
      limit
    );
    sendSuccess(res, "User stories", result);
  }),

  /** GET /users (ADMIN) — paginated, filterable user list. */
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await userService.listUsers(req.validatedQuery as unknown as ListUsersQuery);
    sendSuccess(res, "Users retrieved", result);
  }),

  /** PATCH /users/:id (ADMIN) — roles / activation / verification. */
  update: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateUser({
      targetUserId: (req.params as { id: string }).id,
      actorUserId: req.user!.id,
      ...req.body,
    });
    sendSuccess(res, "User updated", { user });
  }),

  /** DELETE /users/:id (ADMIN) — soft-delete and revoke all sessions. */
  remove: asyncHandler(async (req: Request, res: Response) => {
    await userService.softDeleteUser((req.params as { id: string }).id, req.user!.id);
    sendNoContent(res);
  }),
};
