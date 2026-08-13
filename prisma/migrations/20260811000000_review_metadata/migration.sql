-- Upgrade: moderation review metadata (2026-08-11)
-- Records WHO made the last moderation decision on a story and WHEN it was made
-- (approve / reject / revision), alongside the existing approvedAt/rejectionReason.
-- Applied with `prisma db push` on the live database; kept as a file so fresh
-- environments can replay it via `prisma migrate deploy`.

-- AlterTable
ALTER TABLE `stories` ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `reviewedBy` VARCHAR(36) NULL;

-- AddForeignKey
ALTER TABLE `stories` ADD CONSTRAINT `stories_reviewedBy_fkey` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX `stories_reviewedBy_idx` ON `stories`(`reviewedBy`);
