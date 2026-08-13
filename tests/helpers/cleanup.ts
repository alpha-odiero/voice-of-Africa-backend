/**
 * Removes every row created for integration-test users under a shared email
 * domain. Several tables reference `users` with a RESTRICT FK (auditLogs,
 * notifications, readingHistory, stories, comments, ...), so they must be
 * deleted before the users themselves.
 */
import { PrismaClient } from "../../generated/prisma/client";

export async function cleanupTestDomainUsers(
  prisma: PrismaClient,
  domain: string
): Promise<void> {
  const emailLike = { endsWith: `@${domain}` } as const;
  await prisma.auditLog.deleteMany({ where: { user: { email: emailLike } } });
  await prisma.notification.deleteMany({ where: { recipient: { email: emailLike } } });
  await prisma.emailLog.deleteMany({ where: { recipient: { email: emailLike } } });
  await prisma.storyReport.deleteMany({ where: { reporter: { email: emailLike } } });
  await prisma.follow.deleteMany({ where: { follower: { email: emailLike } } });
  await prisma.follow.deleteMany({ where: { following: { email: emailLike } } });
  await prisma.storyLike.deleteMany({ where: { user: { email: emailLike } } });
  await prisma.bookmark.deleteMany({ where: { user: { email: emailLike } } });
  await prisma.readingHistory.deleteMany({ where: { user: { email: emailLike } } });
  await prisma.comment.deleteMany({ where: { author: { email: emailLike } } });
  await prisma.story.deleteMany({
    where: {
      OR: [
        { author: { email: emailLike } },
        { creator: { email: emailLike } },
        { updater: { email: emailLike } },
      ],
    },
  });
  await prisma.media.deleteMany({ where: { uploader: { email: emailLike } } });
  await prisma.user.deleteMany({ where: { email: emailLike } });
}
