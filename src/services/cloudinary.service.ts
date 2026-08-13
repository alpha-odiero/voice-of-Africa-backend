import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";
import { logger } from "../config/logger";

export interface CloudinaryAsset {
  publicId: string;
  url: string;
  width: number | null;
  height: number | null;
  bytes: number;
  format: string;
  resourceType: string;
}

export interface UploadAssetOptions {
  folder: string;
  resourceType?: "image" | "video" | "raw";
  /** Optional eager transformations (e.g. `[{ width: 800, crop: "limit" }]`). */
  transformation?: Array<Record<string, unknown>>;
}

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME ?? undefined,
  api_key: env.CLOUDINARY_API_KEY ?? undefined,
  api_secret: env.CLOUDINARY_API_SECRET ?? undefined,
});

/**
 * Thin wrapper around the Cloudinary SDK. Every method is defensive: failures
 * surface as thrown errors so callers can fall back to local storage.
 */
export const cloudinaryService = {
  get enabled(): boolean {
    return Boolean(
      env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    );
  },

  upload(buffer: Buffer, options: UploadAssetOptions): Promise<CloudinaryAsset> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder,
          resource_type: options.resourceType ?? "image",
          ...(options.transformation ? { transformation: options.transformation } : {}),
        },
        (error, result) => {
          if (error || !result) {
            logger.error("Cloudinary upload failed", {
              error: error instanceof Error ? error.message : error,
            });
            reject(error ?? new Error("Cloudinary upload failed"));
            return;
          }
          resolve({
            publicId: result.public_id,
            url: result.secure_url ?? result.url,
            width: result.width ?? null,
            height: result.height ?? null,
            bytes: result.bytes ?? 0,
            format: result.format ?? "",
            resourceType: result.resource_type ?? options.resourceType ?? "image",
          });
        }
      );
      stream.end(buffer);
    });
  },

  async remove(publicId: string, resourceType = "image"): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      logger.warn("Cloudinary destroy failed", {
        publicId,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /**
   * Uploads a replacement asset and removes the previous one. Safe when
   * `previousPublicId` is null/empty.
   */
  async replace(
    previousPublicId: string | null | undefined,
    buffer: Buffer,
    options: UploadAssetOptions
  ): Promise<CloudinaryAsset> {
    const uploaded = await this.upload(buffer, options);
    if (previousPublicId) {
      await this.remove(previousPublicId, options.resourceType ?? "image");
    }
    return uploaded;
  },
};
