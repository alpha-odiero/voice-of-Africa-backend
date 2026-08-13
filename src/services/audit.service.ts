import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";
import { logger } from "../config/logger";

export interface AuditEntry {
  userId: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

/** Append-only audit trail. Failures are logged, never thrown to callers. */
export const auditService = {
  async log(entry: AuditEntry): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          resourceType: entry.resourceType,
          resourceId: entry.resourceId,
          metadata: (entry.metadata ?? null) as
            | Prisma.InputJsonValue
            | Prisma.NullableJsonNullValueInput,
          ipAddress: entry.ipAddress,
        },
      });
    } catch (err) {
      logger.error("Failed to write audit log", {
        error: err instanceof Error ? err.message : err,
        action: entry.action,
      });
    }
  },
};
