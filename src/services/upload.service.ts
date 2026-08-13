import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MediaType } from "../../generated/prisma/enums";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { mediaRepository } from "../repositories/media.repository";
import { AppError } from "../utils/AppError";
import { HTTP_STATUS } from "../constants";
import { cloudinaryService } from "./cloudinary.service";

export interface UploadFileInput {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface StoreOptions {
  /** Purpose of the asset — drives the Cloudinary folder and Media.type. */
  purpose?: MediaType;
}

export interface StoredMedia {
  id: string;
  url: string;
  publicId: string | null;
  resourceType: string | null;
  type: MediaType;
  format: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  createdAt: Date;
}

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const CLOUD_FOLDER: Record<MediaType, string> = {
  PROFILE_IMAGE: "voa/profiles",
  STORY_COVER: "voa/covers",
  STORY_CONTENT: "voa/content",
  GENERIC: "voa/generic",
};

/**
 * Validates the binary signature of an uploaded file. The multer MIME filter
 * is spoofable, so the actual bytes are checked here: a file that is really an
 * SVG/HTML payload (starts with '<') is rejected even if it claims a JPEG MIME.
 */
function detectImageSignature(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  const head = buffer.subarray(0, 16);

  // JPEG: FF D8 FF
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return true;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (PNG.every((b, i) => head[i] === b)) return true;

  // GIF: GIF87a / GIF89a
  const gif = head.toString("ascii", 0, 6);
  if (gif === "GIF87a" || gif === "GIF89a") return true;

  // WebP: RIFF....WEBP
  if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") return true;

  // AVIF: ISO-BMFF box whose major brand is avif/avis
  if (head.toString("ascii", 4, 8) === "ftyp") {
    const brand = head.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return true;
  }

  // Anything that begins with markup is not a raster image (rejects SVG/HTML).
  const firstDataByte = buffer.find(
    (b) => b !== 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d
  );
  if (firstDataByte === 0x3c /* '<' */) return false;

  return false;
}

export const uploadService = {
  /**
   * Stores a file either on Cloudinary (when configured) or local disk, and
   * registers a Media row with the asset's purpose.
   */
  async store(file: UploadFileInput, uploadedBy: string, options: StoreOptions = {}): Promise<StoredMedia> {
    const purpose = options.purpose ?? "GENERIC";
    if (file.size <= 0) {
      throw new AppError("Empty file", HTTP_STATUS.BAD_REQUEST);
    }
    if (file.size > env.MAX_UPLOAD_BYTES) {
      throw new AppError("File exceeds the maximum upload size", HTTP_STATUS.PAYLOAD_TOO_LARGE);
    }
    if (!detectImageSignature(file.buffer)) {
      throw new AppError("Invalid image file", HTTP_STATUS.BAD_REQUEST);
    }

    // --- Cloudinary path -----------------------------------------------------
    if (cloudinaryService.enabled) {
      try {
        const asset = await cloudinaryService.upload(file.buffer, {
          folder: CLOUD_FOLDER[purpose],
        });
        const media = await mediaRepository.create({
          uploadedBy,
          publicId: asset.publicId,
          url: asset.url,
          resourceType: asset.resourceType,
          type: purpose,
          format: asset.format,
          width: asset.width,
          height: asset.height,
          bytes: asset.bytes,
        });
        return {
          id: media.id,
          url: media.url,
          publicId: media.publicId,
          resourceType: media.resourceType,
          type: media.type,
          format: media.format,
          width: media.width,
          height: media.height,
          bytes: media.bytes,
          createdAt: media.createdAt,
        };
      } catch (err) {
        logger.error("Cloudinary upload failed, falling back to local storage", {
          error: err instanceof Error ? err.message : err,
        });
      }
    }

    // --- Local-disk fallback ------------------------------------------------
    const extension = EXT_BY_MIME[file.mimetype] ?? "bin";
    const filename = `${randomUUID()}.${extension}`;
    const relativePath = `${env.UPLOAD_DIR}/${filename}`;
    const absolutePath = path.resolve(process.cwd(), relativePath);

    try {
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, file.buffer);
    } catch (err) {
      logger.error("Failed to persist uploaded file", { error: err instanceof Error ? err.message : err });
      throw new AppError("Upload failed", HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }

    const media = await mediaRepository.create({
      uploadedBy,
      url: relativePath,
      resourceType: "image",
      type: purpose,
      format: extension,
      bytes: file.size,
    });

    return {
      id: media.id,
      url: media.url,
      publicId: media.publicId,
      resourceType: media.resourceType,
      type: media.type,
      format: media.format,
      width: media.width,
      height: media.height,
      bytes: media.bytes,
      createdAt: media.createdAt,
    };
  },

  /** Marks media as deleted (owner or admin); also removes Cloudinary assets. */
  async remove(id: string, userId: string, isAdmin = false) {
    const removed = await mediaRepository.remove(id, userId, isAdmin);
    if (!removed) {
      throw new AppError("Media not found", HTTP_STATUS.NOT_FOUND);
    }
    if (removed.publicId) {
      await cloudinaryService.remove(removed.publicId, removed.resourceType ?? "image");
    }
  },
};
