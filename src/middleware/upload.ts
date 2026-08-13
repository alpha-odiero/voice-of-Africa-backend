import multer from "multer";
import { env } from "../config/env";

// SVG is intentionally excluded: it is XML and can carry scripts, so it is not
// safe to serve as a user-uploaded image.
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

/** Rejects non-image uploads early with a Multer error the handler maps to 400. */
export class UploadTypeError extends Error {
  constructor(message = "Only JPEG, PNG, WebP, GIF or AVIF image files are allowed") {
    super(message);
    this.name = "UploadTypeError";
  }
}

/**
 * In-memory upload middleware. Files are validated for type + size here and
 * written to disk (or Cloudinary) by UploadService — the route handler stays
 * thin and the DB row is created after the bytes land somewhere durable.
 */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new UploadTypeError());
      return;
    }
    cb(null, true);
  },
});

/** Shared field-name → purpose map (used by the upload routes). */
export const UPLOAD_FIELD = "file";
