import { randomUUID } from "node:crypto";
import request from "supertest";
import app from "../../src/app";
import { prisma } from "../../src/config/database";
import { cleanupTestDomainUsers } from "../helpers/cleanup";

/**
 * Security + authorization coverage for the story publishing lifecycle and the
 * admin profile surface:
 *  - writers and admins create stories that are published immediately
 *  - a cover image is required to create a story
 *  - writers may only edit their own stories and can never flip status
 *  - publishing a story is idempotent and never 500s
 *  - published stories are publicly visible and the author is notified
 *  - /users/me supports email/name/password/profile-image changes
 *  - SVG and spoofed image uploads are rejected
 */

const BASE = "/api/v1";
const TEST_EMAIL_DOMAIN = "sec.voicesofafrica";
const PASSWORD = "Str0ngPass!";

const uniqueEmail = (): string =>
  `sec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@${TEST_EMAIL_DOMAIN}`;

const bearer = (token: string): string => `Bearer ${token}`;

/** A real 1x1 PNG — passes both the MIME filter and the magic-byte check. */
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

interface TestAccount {
  id: string;
  email: string;
  username: string;
  accessToken: string;
}

async function createAccount(username?: string): Promise<TestAccount> {
  const email = uniqueEmail();
  const uname = username ?? `sec_${Math.random().toString(36).slice(2, 10)}`;
  const reg = await request(app)
    .post(`${BASE}/auth/register`)
    .send({ email, username: uname, password: PASSWORD, confirmPassword: PASSWORD });
  expect(reg.status).toBe(201);

  const login = await request(app).post(`${BASE}/auth/login`).send({ email, password: PASSWORD });
  expect(login.status).toBe(200);

  return {
    id: login.body.data.user.id,
    email,
    username: uname,
    accessToken: login.body.data.accessToken,
  };
}

async function grantRole(userId: string, roleName: string): Promise<void> {
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  expect(role).toBeTruthy();
  await prisma.userRole.create({ data: { userId, roleId: role!.id } });
}

/** Uploads a cover, then creates a story with it. Asserts the single
 *  create request auto-publishes. Returns { id, coverMediaId }. */
async function createStoryWithCover(token: string, title: string): Promise<{ id: string; coverMediaId: string }> {
  const up = await request(app)
    .post(`${BASE}/uploads/cover`)
    .set("Authorization", bearer(token))
    .attach("image", TINY_PNG, { filename: "cover.png", contentType: "image/png" });
  expect(up.status).toBe(200);
  const coverMediaId = up.body.data.media.id as string;

  const created = await request(app)
    .post(`${BASE}/stories`)
    .set("Authorization", bearer(token))
    .send({ title, content: "<p>Once upon a time in Africa...</p>", coverMediaId });
  expect(created.status).toBe(201);
  expect(created.body.data.story.status).toBe("PUBLISHED");
  return { id: created.body.data.story.id as string, coverMediaId };
}

let admin: TestAccount;
let author: TestAccount;
let reader: TestAccount;

beforeAll(async () => {
  admin = await createAccount(`sec_admin_${Date.now()}`);
  await grantRole(admin.id, "ADMIN");
  author = await createAccount(`sec_author_${Date.now()}`);
  await grantRole(author.id, "AUTHOR");
  reader = await createAccount(`sec_reader_${Date.now()}`);
});

afterAll(async () => {
  await cleanupTestDomainUsers(prisma, TEST_EMAIL_DOMAIN);
  await prisma.$disconnect();
});

describe("Moderation security + admin profile", () => {
  describe("Story edit authorization (PATCH /stories/:id)", () => {
    let story: { id: string; coverMediaId: string };

    beforeAll(async () => {
      story = await createStoryWithCover(author.accessToken, `Author-Only ${randomUUID()}`);
    });

    it("lets the author edit their own story", async () => {
      const res = await request(app)
        .patch(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(author.accessToken))
        .send({ title: "Author-Only Edited" });
      expect(res.status).toBe(200);
      expect(res.body.data.story.title).toBe("Author-Only Edited");
    });

    it("rejects a non-author (reader) with 403", async () => {
      const res = await request(app)
        .patch(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(reader.accessToken))
        .send({ title: "Hacked Title" });
      expect(res.status).toBe(403);
    });

    it("rejects an admin trying to edit another writer's story with 403", async () => {
      const res = await request(app)
        .patch(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(admin.accessToken))
        .send({ title: "Admin Rewrite" });
      expect(res.status).toBe(403);
    });

    it("never lets the author change status through PATCH — status is ignored", async () => {
      const before = await request(app)
        .get(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(author.accessToken));
      expect(before.status).toBe(200);
      expect(before.body.data.story.status).toBe("PUBLISHED");

      const res = await request(app)
        .patch(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(author.accessToken))
        .send({ status: "DRAFT", content: "<p>New content</p>" });
      expect(res.status).toBe(200);
      expect(res.body.data.story.status).toBe("PUBLISHED");

      const after = await request(app)
        .get(`${BASE}/stories/${story.id}`)
        .set("Authorization", bearer(author.accessToken));
      expect(after.body.data.story.content).toContain("New content");
      expect(after.body.data.story.status).toBe("PUBLISHED");
    });
  });

  describe("Story auto-publish (create = publish)", () => {
    let pending: { id: string; coverMediaId: string };

    beforeAll(async () => {
      pending = await createStoryWithCover(author.accessToken, `Auto-Publish ${randomUUID()}`);
    });

    it("creates the story already PUBLISHED in one request", async () => {
      const res = await request(app)
        .get(`${BASE}/stories/${pending.id}`)
        .set("Authorization", bearer(author.accessToken));
      expect(res.status).toBe(200);
      expect(res.body.data.story.status).toBe("PUBLISHED");
    });

    it("publishes instantly with a publishedAt timestamp", async () => {
      const row = await prisma.story.findUnique({
        where: { id: pending.id },
        select: { status: true, publishedAt: true },
      });
      expect(row?.status).toBe("PUBLISHED");
      expect(row?.publishedAt).toBeTruthy();
    });

    it("makes the created story visible to unauthenticated readers", async () => {
      const res = await request(app).get(`${BASE}/stories/${pending.id}`);
      expect(res.status).toBe(200);
      expect(res.body.data.story.status).toBe("PUBLISHED");
    });

    it("re-publishing (submit/publish) an already-published story is idempotent — never 500", async () => {
      const submitted = await request(app)
        .post(`${BASE}/stories/${pending.id}/submit`)
        .set("Authorization", bearer(author.accessToken));
      expect(submitted.status).toBe(200);
      expect(submitted.body.data.story.status).toBe("PUBLISHED");

      const published = await request(app)
        .post(`${BASE}/stories/${pending.id}/publish`)
        .set("Authorization", bearer(author.accessToken));
      expect(published.status).toBe(200);
      expect(published.body.data.story.status).toBe("PUBLISHED");

      const badDate = await request(app)
        .post(`${BASE}/stories/${pending.id}/publish`)
        .set("Authorization", bearer(author.accessToken))
        .send({ scheduledAt: "not-a-valid-date" });
      expect(badDate.status).toBe(400);
      expect(badDate.body.message).toBe("scheduledAt must be a valid date");
    });

    it("sends the author a STORY_PUBLISHED notification", async () => {
      const notif = await prisma.notification.findFirst({
        where: { recipientId: author.id, type: "STORY_PUBLISHED" },
        orderBy: { createdAt: "desc" },
      });
      expect(notif).toBeTruthy();
    });

    it("requires a cover image — creating a story without one is a controlled 400", async () => {
      const res = await request(app)
        .post(`${BASE}/stories`)
        .set("Authorization", bearer(author.accessToken))
        .send({ title: `No-Cover ${randomUUID()}`, content: "<p>No cover here</p>" });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("Story publishing authorization (POST /stories)", () => {
    it("lets an ADMIN create a story that is immediately PUBLISHED", async () => {
      const created = await createStoryWithCover(admin.accessToken, `Admin Story ${randomUUID()}`);
      const res = await request(app)
        .get(`${BASE}/stories/${created.id}`)
        .set("Authorization", bearer(admin.accessToken));
      expect(res.status).toBe(200);
      expect(res.body.data.story.status).toBe("PUBLISHED");
    });

    it("rejects a READER with 403", async () => {
      const res = await request(app)
        .post(`${BASE}/stories`)
        .set("Authorization", bearer(reader.accessToken))
        .send({ title: "Reader Story", content: "<p>x</p>", coverMediaId: randomUUID() });
      expect(res.status).toBe(403);
    });

    it("isolates the dashboard: GET /stories/mine only returns the caller's stories", async () => {
      const mine = await request(app)
        .get(`${BASE}/stories/mine`)
        .set("Authorization", bearer(author.accessToken));
      expect(mine.status).toBe(200);
      expect(Array.isArray(mine.body.data.items)).toBe(true);
      const foreignIds = mine.body.data.items.filter(
        (s: { author: { id: string } }) => s.author.id !== author.id
      );
      expect(foreignIds).toEqual([]);
    });

    it("makes both writer and admin stories visible on the public list", async () => {
      const token = `pub${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
      const writerStory = await createStoryWithCover(author.accessToken, `${token}-writer`);
      const adminStory = await createStoryWithCover(admin.accessToken, `${token}-admin`);
      const res = await request(app).get(`${BASE}/stories?search=${token}`);
      expect(res.status).toBe(200);
      const ids = res.body.data.items.map((s: { id: string }) => s.id);
      expect(ids).toContain(writerStory.id);
      expect(ids).toContain(adminStory.id);
    });
  });

  describe("Admin profile (PATCH /users/me)", () => {
    it("returns profileImage + name and never a password hash", async () => {
      const res = await request(app)
        .get(`${BASE}/users/me`)
        .set("Authorization", bearer(admin.accessToken));
      expect(res.status).toBe(200);
      expect(res.body.data.user.profile.name).toBeDefined();
      expect(res.body.data.user.profile.profileImage).toBe(null);
      expect(res.body.data.user).not.toHaveProperty("passwordHash");
    });

    it("accepts `name` as an alias for displayName", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", bearer(reader.accessToken))
        .send({ name: "Reader One" });
      expect(res.status).toBe(200);
      expect(res.body.data.user.profile.displayName).toBe("Reader One");
      expect(res.body.data.user.profile.name).toBe("Reader One");
    });

    it("changes the account email and invalidates verification", async () => {
      const newEmail = uniqueEmail();
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", bearer(reader.accessToken))
        .send({ email: newEmail });
      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe(newEmail);
      expect(res.body.data.user.isEmailVerified).toBe(false);

      const audit = await prisma.auditLog.findFirst({
        where: { userId: reader.id, action: "USER_EMAIL_CHANGED" },
        orderBy: { createdAt: "desc" },
      });
      expect(audit).toBeTruthy();
    });

    it("returns 409 when the email belongs to another active account", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", bearer(author.accessToken))
        .send({ email: admin.email });
      expect(res.status).toBe(409);
    });

    it("changes the password via PATCH /users/me/password and revokes other sessions", async () => {
      const fresh = await createAccount();
      const newPassword = "NewStr0ngPass!";

      const res = await request(app)
        .patch(`${BASE}/users/me/password`)
        .set("Authorization", bearer(fresh.accessToken))
        .send({ currentPassword: PASSWORD, newPassword, confirmPassword: newPassword });
      expect(res.status).toBe(200);

      const oldLogin = await request(app)
        .post(`${BASE}/auth/login`)
        .send({ email: fresh.email, password: PASSWORD });
      expect(oldLogin.status).toBe(401);

      const newLogin = await request(app)
        .post(`${BASE}/auth/login`)
        .send({ email: fresh.email, password: newPassword });
      expect(newLogin.status).toBe(200);
    });

    it("rejects a wrong current password", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me/password`)
        .set("Authorization", bearer(reader.accessToken))
        .send({ currentPassword: "WrongPass!", newPassword: "NewStr0ngPass!", confirmPassword: "NewStr0ngPass!" });
      expect(res.status).toBe(400);
    });
  });

  describe("Profile image upload (POST /users/me/profile-image)", () => {
    it("attaches the uploaded image and exposes profileImage", async () => {
      const res = await request(app)
        .post(`${BASE}/users/me/profile-image`)
        .set("Authorization", bearer(admin.accessToken))
        .attach("image", TINY_PNG, { filename: "avatar.png", contentType: "image/png" });
      expect(res.status).toBe(200);
      expect(res.body.data.user.profile.avatarMediaId).toBeTruthy();
      expect(res.body.data.user.profile.profileImage).toBeTruthy();

      const me = await request(app)
        .get(`${BASE}/users/me`)
        .set("Authorization", bearer(admin.accessToken));
      expect(me.body.data.user.profile.profileImage).toBe(res.body.data.user.profile.profileImage);

      const audit = await prisma.auditLog.findFirst({
        where: { userId: admin.id, action: "USER_PROFILE_IMAGE_UPDATED" },
        orderBy: { createdAt: "desc" },
      });
      expect(audit).toBeTruthy();
    });
  });

  describe("Public profile never leaks email", () => {
    it("exposes profileImage but omits the email", async () => {
      const res = await request(app).get(`${BASE}/users/${admin.username}`);
      expect(res.status).toBe(200);
      expect(res.body.data.profile.profileImage).toBeTruthy();
      expect(res.body.data.profile).not.toHaveProperty("email");
    });
  });

  describe("Upload hardening", () => {
    it("rejects SVG files outright", async () => {
      const svg = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
      );
      const res = await request(app)
        .post(`${BASE}/users/me/profile-image`)
        .set("Authorization", bearer(author.accessToken))
        .attach("image", svg, { filename: "evil.svg", contentType: "image/svg+xml" });
      expect(res.status).toBe(400);
    });

    it("rejects a file that claims to be an image but is actually HTML", async () => {
      const fake = Buffer.from("<html><body>not an image</body></html>");
      const res = await request(app)
        .post(`${BASE}/uploads/image`)
        .set("Authorization", bearer(author.accessToken))
        .attach("image", fake, { filename: "fake.png", contentType: "image/png" });
      expect(res.status).toBe(400);
    });
  });
});
