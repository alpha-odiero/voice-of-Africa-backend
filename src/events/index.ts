import { EventEmitter } from "events";

/**
 * Application-level event bus.
 *
 * Services emit domain events (e.g. "user.registered") without knowing who
 * listens. Later modules (notifications, audit logs) attach listeners here,
 * keeping the emitting module decoupled.
 */
export const appEvents = new EventEmitter();
appEvents.setMaxListeners(50);

export const AUTH_EVENTS = {
  REGISTERED: "auth.registered",
  LOGIN_SUCCESS: "auth.login_success",
  LOGIN_FAILED: "auth.login_failed",
  LOGOUT: "auth.logout",
  REFRESHED: "auth.refreshed",
  EMAIL_VERIFIED: "auth.email_verified",
  PASSWORD_RESET_REQUESTED: "auth.password_reset_requested",
  PASSWORD_RESET: "auth.password_reset",
  PASSWORD_CHANGED: "auth.password_changed",
} as const;

export const USER_EVENTS = {
  PROFILE_UPDATED: "user.profile_updated",
  ROLES_CHANGED: "user.roles_changed",
  STATUS_CHANGED: "user.status_changed",
  DELETED: "user.deleted",
  FOLLOWED: "user.followed",
} as const;

export const STORY_EVENTS = {
  CREATED: "story.created",
  UPDATED: "story.updated",
  PUBLISHED: "story.published",
  SCHEDULED: "story.scheduled",
  DELETED: "story.deleted",
  SUBMITTED: "story.submitted",
  MODERATED: "story.moderated",
  REPORTED: "story.reported",
  CHAPTER_ADDED: "story.chapter_added",
  CHAPTER_UPDATED: "story.chapter_updated",
  CHAPTER_PUBLISHED: "story.chapter_published",
  CHAPTER_DELETED: "story.chapter_deleted",
} as const;

export const COMMENT_EVENTS = {
  CREATED: "comment.created",
  UPDATED: "comment.updated",
  DELETED: "comment.deleted",
  LIKED: "comment.liked",
} as const;

export const REACTION_EVENTS = {
  LIKED: "reaction.liked",
  BOOKMARKED: "reaction.bookmarked",
} as const;

export const NOTIFICATION_EVENTS = {
  CREATED: "notification.created",
} as const;
