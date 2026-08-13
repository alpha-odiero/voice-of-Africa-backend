-- Upgrade: story auto-publish (2026-08-12)
-- The writer approval workflow is removed. A writer-submitted story is now
-- PUBLISHED immediately and becomes visible on the public site and in the
-- admin dashboard. This migration:
--   1. Appends STORY_PUBLISHED to the notifications + emailLogs enum values
--      (appended so existing storage indices stay valid).
--   2. Migrates stories still stuck in the moderation queue (SUBMITTED /
--      UNDER_REVIEW / APPROVED) to PUBLISHED, because they were submitted by
--      their authors with the intent to be published. REJECTED stories are
--      left untouched (they were deliberately not published).

-- AlterTable: notifications.type
ALTER TABLE `notifications` MODIFY `type` ENUM('COMMENT', 'LIKE', 'BOOKMARK', 'FOLLOW', 'REPORT', 'SYSTEM', 'AUTHOR_APPROVED', 'AUTHOR_REJECTED', 'STORY_APPROVED', 'STORY_REJECTED', 'STORY_REVISION_REQUESTED', 'STORY_SUBMITTED', 'WRITER_APPLICATION_SUBMITTED', 'STORY_TRENDING', 'STORY_LATEST', 'STORY_FEATURED', 'ACCOUNT_CREATED', 'ACCOUNT_UPDATED', 'PASSWORD_CHANGED', 'EMAIL_CHANGED', 'ADMIN_BROADCAST', 'STORY_PUBLISHED') NOT NULL DEFAULT 'SYSTEM';

-- AlterTable: emailLogs.type
ALTER TABLE `emailLogs` MODIFY `type` ENUM('VERIFICATION', 'PASSWORD_RESET', 'WRITER_APPROVED', 'WRITER_REJECTED', 'STORY_APPROVED', 'STORY_REJECTED', 'STORY_REVISION_REQUESTED', 'STORY_TRENDING', 'STORY_LATEST', 'STORY_FEATURED', 'ACCOUNT_CREATED', 'ACCOUNT_UPDATED', 'PASSWORD_CHANGED', 'EMAIL_CHANGED', 'ADMIN_MESSAGE', 'DAILY_DIGEST', 'WEEKLY_DIGEST', 'STORY_SUBMITTED', 'STORY_PUBLISHED') NOT NULL;

-- DataMigration: publish stories still waiting in the moderation queue.
-- Historical moderation statuses no longer gate visibility.
UPDATE `stories`
SET `status` = 'PUBLISHED',
    `publishedAt` = COALESCE(`publishedAt`, CURRENT_TIMESTAMP(3))
WHERE `status` IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED')
  AND `deletedAt` IS NULL;
