import { HTTP_STATUS } from "../constants";
import { USER_EVENTS, appEvents } from "../events";
import { followRepository } from "../repositories/follow.repository";
import { userRepository } from "../repositories/user.repository";
import type { AuthenticatedUser } from "../types";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { notificationService } from "./notification.service";

function normalizeUserId(result: { id: string } | null, identifier: string): string {
  if (!result) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  return result.id;
}

export const followService = {
  /** Resolves the target user id from a UUID or username and returns stats. */
  async getFollowStats(identifier: string, viewer?: AuthenticatedUser | null) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);

    const [followerCount, followingCount, isFollowing] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(targetId),
      viewer && viewer.id !== targetId
        ? followRepository.isFollowing(viewer.id, targetId)
        : Promise.resolve(false),
    ]);

    return {
      user: {
        id: target!.id,
        username: target!.profile?.username ?? null,
        displayName: target!.profile?.displayName ?? null,
        avatarMediaId: target!.profile?.avatarMediaId ?? null,
      },
      followerCount,
      followingCount,
      isFollowing,
    };
  },

  async listFollowers(identifier: string, page: number, limit: number) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    const { total, items } = await followRepository.listFollowers(targetId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  async listFollowing(identifier: string, page: number, limit: number) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    const { total, items } = await followRepository.listFollowing(targetId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  /** Follows a user. Self-follow is rejected; repeated follows are idempotent. */
  async follow(identifier: string, actor: AuthenticatedUser) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);

    if (targetId === actor.id) {
      throw new AppError("You cannot follow yourself", HTTP_STATUS.BAD_REQUEST);
    }

    const created = await followRepository.follow(actor.id, targetId);
    if (created) {
      appEvents.emit(USER_EVENTS.FOLLOWED, { actorUserId: actor.id, targetUserId: targetId });
      const follower = await userRepository.findById(actor.id);
      const followerName = follower?.profile?.displayName ?? follower?.profile?.username ?? "Someone";
      await notificationService.createNotification({
        recipientId: targetId,
        senderId: actor.id,
        type: "FOLLOW",
        title: `${followerName} started following you`,
        data: { followerId: actor.id, targetUserId: targetId },
      });
    }

    const [followerCount, followingCount] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(actor.id),
    ]);
    return { following: true, followerCount, followingCount };
  },

  /** Unfollows a user. Not following is idempotent. */
  async unfollow(identifier: string, actor: AuthenticatedUser) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);

    if (targetId === actor.id) {
      throw new AppError("You cannot unfollow yourself", HTTP_STATUS.BAD_REQUEST);
    }

    await followRepository.unfollow(actor.id, targetId);

    const [followerCount, followingCount] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(actor.id),
    ]);
    return { following: false, followerCount, followingCount };
  },

  /** Whether the actor follows the target (used by the GET follow endpoint). */
  async isFollowing(identifier: string, actor: AuthenticatedUser): Promise<boolean> {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    return followRepository.isFollowing(actor.id, targetId);
  },

  /** Ids of everyone the user follows, for feed generation. */
  async followingIds(userId: string): Promise<string[]> {
    return followRepository.listFollowingIds(userId);
  },
};
