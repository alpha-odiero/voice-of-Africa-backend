-- Upgrade: admin / moderation / discovery / digests (2026-08-09)
-- - Story moderation lifecycle (SUBMITTED / UNDER_REVIEW / APPROVED / REJECTED)
-- - Writer applications, moderation history, featured authors
-- - Email logging + email preferences + digest logs
-- - Media purpose (`type` column), story soft-delete audit fields
--
-- Note: the `stories` ALTER is split into separate statements because TiDB
-- does not reliably combine ADD COLUMN with MODIFY COLUMN in one ALTER.

-- AlterTable
ALTER TABLE `media` ADD COLUMN `type` ENUM('PROFILE_IMAGE', 'STORY_COVER', 'STORY_CONTENT', 'GENERIC') NOT NULL DEFAULT 'GENERIC';

-- AlterTable (new values appended so existing enum storage indices stay valid)
ALTER TABLE `notifications` MODIFY `type` ENUM('COMMENT', 'LIKE', 'BOOKMARK', 'FOLLOW', 'REPORT', 'SYSTEM', 'AUTHOR_APPROVED', 'AUTHOR_REJECTED', 'STORY_APPROVED', 'STORY_REJECTED', 'STORY_REVISION_REQUESTED', 'STORY_SUBMITTED', 'WRITER_APPLICATION_SUBMITTED', 'STORY_TRENDING', 'STORY_LATEST', 'STORY_FEATURED', 'ACCOUNT_CREATED', 'ACCOUNT_UPDATED', 'PASSWORD_CHANGED', 'EMAIL_CHANGED', 'ADMIN_BROADCAST') NOT NULL DEFAULT 'SYSTEM';

-- AlterTable: add lifecycle + audit columns
ALTER TABLE `stories` ADD COLUMN `approvedAt` DATETIME(3) NULL,
    ADD COLUMN `deletedBy` VARCHAR(36) NULL,
    ADD COLUMN `deletionReason` TEXT NULL,
    ADD COLUMN `rejectionReason` TEXT NULL,
    ADD COLUMN `submittedAt` DATETIME(3) NULL;

-- AlterTable: extend the status enum (separate statement, see header note)
ALTER TABLE `stories` MODIFY `status` ENUM('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT';

-- CreateTable
CREATE TABLE `writerApplications` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `message` TEXT NULL,
    `portfolioUrl` VARCHAR(2048) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'PENDING',
    `reviewedBy` VARCHAR(36) NULL,
    `reviewNote` TEXT NULL,
    `reviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `writerApplications_userId_idx`(`userId`),
    INDEX `writerApplications_status_idx`(`status`),
    INDEX `writerApplications_reviewedBy_idx`(`reviewedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `moderationActions` (
    `id` VARCHAR(36) NOT NULL,
    `storyId` VARCHAR(36) NOT NULL,
    `moderatorId` VARCHAR(36) NOT NULL,
    `action` ENUM('SUBMITTED', 'APPROVED', 'REJECTED', 'REVISION_REQUESTED', 'PUBLISHED', 'UNPUBLISHED', 'HIDDEN', 'UNHIDDEN', 'DELETED') NOT NULL,
    `note` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `moderationActions_storyId_idx`(`storyId`),
    INDEX `moderationActions_moderatorId_idx`(`moderatorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `featuredAuthors` (
    `id` VARCHAR(36) NOT NULL,
    `authorId` VARCHAR(36) NOT NULL,
    `featuredBy` VARCHAR(36) NOT NULL,
    `reason` TEXT NULL,
    `startsAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `endsAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `featuredAuthors_authorId_idx`(`authorId`),
    INDEX `featuredAuthors_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `emailLogs` (
    `id` VARCHAR(36) NOT NULL,
    `recipientId` VARCHAR(36) NULL,
    `email` VARCHAR(320) NOT NULL,
    `subject` VARCHAR(255) NOT NULL,
    `type` ENUM('VERIFICATION', 'PASSWORD_RESET', 'WRITER_APPROVED', 'WRITER_REJECTED', 'STORY_APPROVED', 'STORY_REJECTED', 'STORY_REVISION_REQUESTED', 'STORY_TRENDING', 'STORY_LATEST', 'STORY_FEATURED', 'ACCOUNT_CREATED', 'ACCOUNT_UPDATED', 'PASSWORD_CHANGED', 'EMAIL_CHANGED', 'ADMIN_MESSAGE', 'DAILY_DIGEST', 'WEEKLY_DIGEST', 'STORY_SUBMITTED') NOT NULL,
    `status` ENUM('QUEUED', 'SENT', 'FAILED') NOT NULL DEFAULT 'QUEUED',
    `error` TEXT NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `emailLogs_recipientId_idx`(`recipientId`),
    INDEX `emailLogs_type_createdAt_idx`(`type`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `emailPreferences` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `dailyTrending` BOOLEAN NOT NULL DEFAULT true,
    `weeklyDigest` BOOLEAN NOT NULL DEFAULT true,
    `latestStories` BOOLEAN NOT NULL DEFAULT true,
    `authorUpdates` BOOLEAN NOT NULL DEFAULT true,
    `systemEmails` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `emailPreferences_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `digestLogs` (
    `id` VARCHAR(36) NOT NULL,
    `type` ENUM('DAILY', 'WEEKLY') NOT NULL,
    `periodStart` DATETIME(3) NOT NULL,
    `periodEnd` DATETIME(3) NOT NULL,
    `recipientCount` INTEGER NOT NULL DEFAULT 0,
    `emailCount` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('SUCCESS', 'PARTIAL', 'FAILED') NOT NULL DEFAULT 'SUCCESS',
    `error` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `digestLogs_type_createdAt_idx`(`type`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex (split from the AlterTable — column added above)
CREATE INDEX `stories_status_submittedAt_idx` ON `stories`(`status`, `submittedAt`);

-- AddForeignKey
ALTER TABLE `stories` ADD CONSTRAINT `stories_deletedBy_fkey` FOREIGN KEY (`deletedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `writerApplications` ADD CONSTRAINT `writerApplications_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `writerApplications` ADD CONSTRAINT `writerApplications_reviewedBy_fkey` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `moderationActions` ADD CONSTRAINT `moderationActions_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `moderationActions` ADD CONSTRAINT `moderationActions_moderatorId_fkey` FOREIGN KEY (`moderatorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `featuredAuthors` ADD CONSTRAINT `featuredAuthors_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `featuredAuthors` ADD CONSTRAINT `featuredAuthors_featuredBy_fkey` FOREIGN KEY (`featuredBy`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `emailLogs` ADD CONSTRAINT `emailLogs_recipientId_fkey` FOREIGN KEY (`recipientId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `emailPreferences` ADD CONSTRAINT `emailPreferences_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
