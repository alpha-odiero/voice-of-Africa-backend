import type { MediaType } from "../../generated/prisma/enums";
import { prisma } from "../config/database";

export interface CreateMediaData {
  uploadedBy: string;
  publicId?: string | null;
  url: string;
  resourceType?: string | null;
  type?: MediaType;
  format?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
}

export const mediaRepository = {
  create(data: CreateMediaData) {
    return prisma.media.create({
      data: {
        ...data,
        type: data.type ?? "GENERIC",
      },
    });
  },

  findById(id: string) {
    return prisma.media.findUnique({
      where: { id },
      select: {
        id: true,
        uploadedBy: true,
        publicId: true,
        url: true,
        resourceType: true,
        type: true,
        format: true,
        width: true,
        height: true,
        bytes: true,
        createdAt: true,
      },
    });
  },

  /** True when the media exists, is owned by the user, and is not deleted. */
  owns(id: string, userId: string) {
    return prisma.media
      .findFirst({
        where: { id, uploadedBy: userId, deletedAt: null },
        select: { id: true },
      })
      .then(Boolean);
  },

  /**
   * Soft-deletes media owned by the user (or any media when `isAdmin`).
   * Returns the removed row (so callers can clean up Cloudinary) or null.
   */
  async remove(id: string, userId: string, isAdmin: boolean) {
    const media = await prisma.media.findFirst({
      where: {
        id,
        deletedAt: null,
        ...(isAdmin ? {} : { uploadedBy: userId }),
      },
    });
    if (!media) return null;
    await prisma.media.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return media;
  },
};
