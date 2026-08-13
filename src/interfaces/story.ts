import type { StoryStatus, StoryVisibility } from "../../generated/prisma/enums";

export interface CreateStoryInput {
  authorId: string;
  title: string;
  subtitle?: string | null;
  content: string;
  excerpt?: string | null;
  coverMediaId?: string | null;
  status?: StoryStatus;
  visibility?: StoryVisibility;
  scheduledFor?: Date | null;
  categoryIds?: string[];
  tagIds?: string[];
  categoryId?: string | null;
  subcategoryId?: string | null;
}

export interface UpdateStoryInput {
  updaterId: string;
  title?: string;
  subtitle?: string | null;
  content?: string;
  excerpt?: string | null;
  coverMediaId?: string | null;
  visibility?: StoryVisibility;
  categoryIds?: string[];
  tagIds?: string[];
  categoryId?: string | null;
  subcategoryId?: string | null;
}

export interface StoryListItem {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  coverMediaId: string | null;
  cover: { url: string } | null;
  status: StoryStatus;
  visibility: StoryVisibility;
  featured: boolean;
  submittedAt: Date | null;
  approvedAt: Date | null;
  rejectionReason: string | null;
  publishedAt: Date | null;
  scheduledFor: Date | null;
  readingTimeMinutes: number;
  wordCount: number;
  viewCount: number;
  likeCount: number;
  bookmarkCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    displayName: string | null;
    avatarMediaId: string | null;
  };
  category: { id: string; name: string; slug: string } | null;
  subcategory: { id: string; name: string; slug: string } | null;
  categories: Array<{ id: string; name: string; slug: string }>;
  tags: Array<{ id: string; name: string; slug: string }>;
}

export interface StoryDetail extends StoryListItem {
  content: string;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface ListStoriesQuery {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  subcategory?: string;
  tag?: string;
  author?: string;
  sortBy: "newest" | "oldest" | "popular" | "title";
  sortOrder?: "asc" | "desc";
}

export interface MyStoriesQuery {
  page: number;
  limit: number;
  status?: StoryStatus | StoryStatus[];
}
