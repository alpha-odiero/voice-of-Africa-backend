import type { WriterApplicationStatus } from "../../generated/prisma/client";
import { HTTP_STATUS, USER_ROLES } from "../constants";
import { userRepository } from "../repositories/user.repository";
import { writerApplicationRepository } from "../repositories/writer-application.repository";
import { AppError } from "../utils/AppError";
import { emailService } from "./email.service";
import { notificationService } from "./notification.service";
import { buildWriterApplicationDecisionEmail } from "../emails/moderationEmails";

export interface WriterApplicationDTO {
  id: string;
  status: string;
  message: string;
  portfolioUrl: string | null;
  feedback: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatarMediaId: string | null;
  } | null;
}

interface ApplicationRow {
  id: string;
  status: string;
  message: string | null;
  portfolioUrl: string | null;
  reviewNote: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  applicant?: {
    id?: string;
    email?: string | null;
    profile?: {
      username?: string | null;
      displayName?: string | null;
      avatarMediaId?: string | null;
    } | null;
  } | null;
}

function toDTO(row: ApplicationRow): WriterApplicationDTO {
  const profile = row.applicant?.profile ?? null;
  return {
    id: row.id,
    status: row.status,
    message: row.message ?? "",
    portfolioUrl: row.portfolioUrl ?? null,
    feedback: row.reviewNote ?? null,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    ...(row.applicant
      ? {
          user: {
            id: row.applicant.id ?? "",
            email: row.applicant.email ?? "",
            username: profile?.username ?? "",
            displayName: profile?.displayName ?? profile?.username ?? "",
            avatarMediaId: profile?.avatarMediaId ?? null,
          },
        }
      : {}),
  };
}

export const writerApplicationService = {
  /**
   * Grants writer access immediately. The manual admin approval workflow has
   * been removed — a user who chooses to become a writer is granted the AUTHOR
   * role on the spot and can create/publish stories right away. The application
   * row is recorded as APPROVED so there is never a "pending" state.
   */
  async create(userId: string, input: { message: string; portfolioUrl?: string }): Promise<WriterApplicationDTO> {
    const roles = await userRepository.getRoleNames(userId);

    if (roles.includes(USER_ROLES.AUTHOR)) {
      const existing = await writerApplicationRepository.findLatestByUser(userId);
      if (existing) {
        return toDTO(existing);
      }
    }

    if (!roles.includes(USER_ROLES.AUTHOR)) {
      await userRepository.setRoles(userId, [...roles, USER_ROLES.AUTHOR]);
    }

    const application = await writerApplicationRepository.create({
      userId,
      message: input.message,
      portfolioUrl: input.portfolioUrl ?? null,
      status: "APPROVED",
    });
    return toDTO(application);
  },

  /** Returns the applicant's most recent application (404 when none exists). */
  async getMy(userId: string): Promise<WriterApplicationDTO> {
    const application = await writerApplicationRepository.findLatestByUser(userId);
    if (!application) {
      throw new AppError("No writer application found", HTTP_STATUS.NOT_FOUND);
    }
    return toDTO(application);
  },

  /** Admin list with optional status filter + keyword search. */
  async list(query: { page: number; limit: number; status?: WriterApplicationStatus; search?: string }) {
    const { total, items } = await writerApplicationRepository.list(query);
    return {
      items: items.map(toDTO),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  /** Approves or rejects an application; approval grants the AUTHOR role. */
  async review(
    id: string,
    actorId: string,
    input: { status: WriterApplicationStatus; feedback?: string }
  ): Promise<WriterApplicationDTO> {
    const existing = await writerApplicationRepository.findById(id);
    if (!existing) {
      throw new AppError("Application not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.status !== "PENDING") {
      throw new AppError("Application has already been reviewed", HTTP_STATUS.CONFLICT);
    }

    await writerApplicationRepository.review(id, {
      status: input.status,
      reviewedBy: actorId,
      reviewNote: input.feedback ?? null,
    });

    if (input.status === "APPROVED") {
      const roles = await userRepository.getRoleNames(existing.userId);
      if (!roles.includes(USER_ROLES.AUTHOR)) {
        await userRepository.setRoles(existing.userId, [...roles, USER_ROLES.AUTHOR]);
      }
    }

    const applicantEmail = existing.applicant?.email ?? undefined;
    const applicantName =
      existing.applicant?.profile?.displayName ??
      existing.applicant?.profile?.username ??
      undefined;
    const approved = input.status === "APPROVED";

    await notificationService.createNotification({
      recipientId: existing.userId,
      senderId: actorId,
      type: approved ? "AUTHOR_APPROVED" : "AUTHOR_REJECTED",
      title: approved ? "You're now a published author" : "Writer application update",
      body: approved
        ? "Congratulations! Your writer application was approved. You can now publish stories."
        : "We're sorry, your writer application was not approved at this time.",
      data: { applicationId: id, status: input.status },
    });

    if (applicantEmail) {
      const message = buildWriterApplicationDecisionEmail(applicantEmail, {
        approved,
        applicantName,
        feedback: input.feedback ?? null,
      });
      emailService.sendAndLog({
        to: applicantEmail,
        recipientId: existing.userId,
        subject: message.subject,
        type: approved ? "WRITER_APPROVED" : "WRITER_REJECTED",
        html: message.html,
        text: message.text,
      }).catch(() => undefined);
    }

    const updated = await writerApplicationRepository.findById(id);
    if (!updated) {
      throw new AppError("Application not found", HTTP_STATUS.NOT_FOUND);
    }
    return toDTO(updated);
  },
};
