import { randomUUID } from "node:crypto";
import request from "supertest";
import app from "../../src/app";
import { prisma } from "../../src/config/database";
import { cleanupTestDomainUsers } from "../helpers/cleanup";

const BASE = "/api/v1";
const TEST_EMAIL_DOMAIN = "test.voicesofafrica";
const PASSWORD = "Str0ngPass!";

const uniqueEmail = (): string =>
  `feat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@${TEST_EMAIL_DOMAIN}`;

interface TestAccount {
  id: string;
  email: string;
  username: string;
  accessToken: string;
}

/** Registers + logs in a fresh test account. */
async function createAccount(username?: string): Promise<TestAccount> {
  const email = uniqueEmail();
  const uname = username ?? `tester_${Math.random().toString(36).slice(2, 10)}`;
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

async function promoteToAdmin(userId: string): Promise<void> {
  const role = await prisma.role.findUnique({ where: { name: "ADMIN" } });
  expect(role).toBeTruthy();
  await prisma.userRole.create({ data: { userId, roleId: role!.id } });
}

const bearer = (token: string): string => `Bearer ${token}`;

let admin: TestAccount;
let alice: TestAccount;

beforeAll(async () => {
  admin = await createAccount(`admin_${Date.now()}`);
  await promoteToAdmin(admin.id);
  alice = await createAccount();
});

afterAll(async () => {
  await cleanupTestDomainUsers(prisma, TEST_EMAIL_DOMAIN);
  await prisma.$disconnect();
});

describe("Module 3 — Audit-gap coverage", () => {
  describe("Catalog mount regression", () => {
    it("serves the canonical /categories and /tags URLs", async () => {
      const [cat, tag] = await Promise.all([
        request(app).get(`${BASE}/categories`),
        request(app).get(`${BASE}/tags`),
      ]);
      expect(cat.status).toBe(200);
      expect(tag.status).toBe(200);
    });

    it("keeps the legacy double-prefixed aliases working", async () => {
      const [cat, tag] = await Promise.all([
        request(app).get(`${BASE}/categories/categories`),
        request(app).get(`${BASE}/tags/tags`),
      ]);
      expect(cat.status).toBe(200);
      expect(tag.status).toBe(200);
    });
  });

  describe("POST /auth/resend-verification", () => {
    it("responds 200 without revealing whether the account exists", async () => {
      const known = await request(app)
        .post(`${BASE}/auth/resend-verification`)
        .send({ email: alice.email });
      expect(known.status).toBe(200);

      const unknown = await request(app)
        .post(`${BASE}/auth/resend-verification`)
        .send({ email: uniqueEmail() });
      expect(unknown.status).toBe(200);
    });

    it("requires an email when the caller is unauthenticated", async () => {
      const res = await request(app).post(`${BASE}/auth/resend-verification`).send({});
      expect(res.status).toBe(400);
    });
  });

  describe("GET /users/:id/stories", () => {
    it("returns a paginated story list for a real user", async () => {
      const res = await request(app).get(`${BASE}/users/${alice.username}/stories`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.pagination.page).toBe(1);
    });

    it("returns an empty list for an unknown user", async () => {
      const res = await request(app).get(`${BASE}/users/ghost_${Date.now()}/stories`);
      expect(res.status).toBe(200);
      expect(res.body.data.items).toEqual([]);
      expect(res.body.data.pagination.total).toBe(0);
    });
  });

  describe("Search sub-resources", () => {
    it("GET /search/stories returns results", async () => {
      const res = await request(app).get(`${BASE}/search/stories?q=test`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
    });

    it("GET /search/authors returns a paginated author list", async () => {
      const res = await request(app).get(`${BASE}/search/authors?q=${alice.username}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.pagination.total).toBeGreaterThanOrEqual(0);
    });

    it("GET /search/tags returns tags", async () => {
      const res = await request(app).get(`${BASE}/search/tags?q=fiction`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
    });
  });

  describe("Public CMS", () => {
    it("GET /cms/pages lists published pages", async () => {
      const res = await request(app).get(`${BASE}/cms/pages`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
    });

    it("GET /cms/navigation, /cms/settings, /cms/homepage all resolve", async () => {
      const [nav, settings, homepage] = await Promise.all([
        request(app).get(`${BASE}/cms/navigation`),
        request(app).get(`${BASE}/cms/settings`),
        request(app).get(`${BASE}/cms/homepage`),
      ]);
      expect(nav.status).toBe(200);
      expect(settings.status).toBe(200);
      expect(homepage.status).toBe(200);
    });

    it("returns 404 for an unknown page on both /cms and legacy /pages paths", async () => {
      const [cms, legacy] = await Promise.all([
        request(app).get(`${BASE}/cms/pages/missing-page`),
        request(app).get(`${BASE}/pages/missing-page`),
      ]);
      expect(cms.status).toBe(404);
      expect(legacy.status).toBe(404);
    });
  });

  describe("Bookmarks alias (/bookmarks)", () => {
    it("requires authentication", async () => {
      const res = await request(app).get(`${BASE}/bookmarks`);
      expect(res.status).toBe(401);
    });

    it("lists the caller's bookmarks", async () => {
      const res = await request(app)
        .get(`${BASE}/bookmarks`)
        .set("Authorization", bearer(alice.accessToken));
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
    });

    it("returns 404 when bookmarking an unknown story", async () => {
      const res = await request(app)
        .post(`${BASE}/bookmarks/${randomUUID()}`)
        .set("Authorization", bearer(alice.accessToken));
      expect(res.status).toBe(404);
    });
  });

  describe("History alias (/history)", () => {
    it("lists the caller's history", async () => {
      const res = await request(app)
        .get(`${BASE}/history`)
        .set("Authorization", bearer(alice.accessToken));
      expect(res.status).toBe(200);
    });

    it("clears the caller's history", async () => {
      const res = await request(app)
        .delete(`${BASE}/history`)
        .set("Authorization", bearer(alice.accessToken));
      expect(res.status).toBe(204);
    });
  });

  describe("Reading lists alias (/reading-lists)", () => {
    it("creates, lists, updates and deletes a reading list", async () => {
      const created = await request(app)
        .post(`${BASE}/reading-lists`)
        .set("Authorization", bearer(alice.accessToken))
        .send({ name: "Afrofuturism", isPublic: true });
      expect(created.status).toBe(201);
      const listId = created.body.data.list.id;
      expect(listId).toBeTruthy();

      const listed = await request(app)
        .get(`${BASE}/reading-lists`)
        .set("Authorization", bearer(alice.accessToken));
      expect(listed.status).toBe(200);
      expect(listed.body.data.items.some((l: { id: string }) => l.id === listId)).toBe(true);

      const updated = await request(app)
        .patch(`${BASE}/reading-lists/${listId}`)
        .set("Authorization", bearer(alice.accessToken))
        .send({ description: "Futurist African fiction" });
      expect(updated.status).toBe(200);
      expect(updated.body.data.list.description).toBe("Futurist African fiction");

      const fetched = await request(app).get(`${BASE}/reading-lists/${listId}`);
      expect(fetched.status).toBe(200);

      const removed = await request(app)
        .delete(`${BASE}/reading-lists/${listId}`)
        .set("Authorization", bearer(alice.accessToken));
      expect(removed.status).toBe(204);
    });
  });

  describe("Reports (/reports)", () => {
    it("requires authentication to submit a report", async () => {
      const res = await request(app).post(`${BASE}/reports`).send({ storyId: randomUUID() });
      expect(res.status).toBe(401);
    });

    it("rejects a body without a story or comment target", async () => {
      const res = await request(app)
        .post(`${BASE}/reports`)
        .set("Authorization", bearer(alice.accessToken))
        .send({ reason: "SPAM" });
      expect(res.status).toBe(400);
    });

    it("returns 404 when reporting an unknown story or comment", async () => {
      const [story, comment] = await Promise.all([
        request(app)
          .post(`${BASE}/reports`)
          .set("Authorization", bearer(alice.accessToken))
          .send({ storyId: randomUUID(), reason: "SPAM" }),
        request(app)
          .post(`${BASE}/reports`)
          .set("Authorization", bearer(alice.accessToken))
          .send({ commentId: randomUUID(), reason: "SPAM" }),
      ]);
      expect(story.status).toBe(404);
      expect(comment.status).toBe(404);
    });

    it("restricts the report list to staff", async () => {
      const forbidden = await request(app)
        .get(`${BASE}/reports`)
        .set("Authorization", bearer(alice.accessToken));
      expect(forbidden.status).toBe(403);

      const allowed = await request(app)
        .get(`${BASE}/reports`)
        .set("Authorization", bearer(admin.accessToken));
      expect(allowed.status).toBe(200);
      expect(Array.isArray(allowed.body.data.items)).toBe(true);
    });
  });

  describe("Analytics", () => {
    it("GET /analytics/dashboard works for any authenticated user", async () => {
      const res = await request(app)
        .get(`${BASE}/analytics/dashboard`)
        .set("Authorization", bearer(alice.accessToken));
      expect(res.status).toBe(200);
      expect(res.body.data.summary).toBeDefined();
      expect(Array.isArray(res.body.data.views)).toBe(true);
    });

    it("restricts per-author analytics to staff", async () => {
      const forbidden = await request(app)
        .get(`${BASE}/analytics/authors/${alice.id}`)
        .set("Authorization", bearer(alice.accessToken));
      expect(forbidden.status).toBe(403);

      const allowed = await request(app)
        .get(`${BASE}/analytics/authors/${alice.id}`)
        .set("Authorization", bearer(admin.accessToken));
      expect(allowed.status).toBe(200);
      expect(allowed.body.data.author.id).toBe(alice.id);
    });
  });

  describe("Admin dashboard", () => {
    it("restricts GET /admin/dashboard to admins", async () => {
      const forbidden = await request(app)
        .get(`${BASE}/admin/dashboard`)
        .set("Authorization", bearer(alice.accessToken));
      expect(forbidden.status).toBe(403);

      const allowed = await request(app)
        .get(`${BASE}/admin/dashboard`)
        .set("Authorization", bearer(admin.accessToken));
      expect(allowed.status).toBe(200);
      expect(allowed.body.data.totals).toBeDefined();
      expect(Array.isArray(allowed.body.data.recentUsers)).toBe(true);
    });
  });

  describe("Uploads", () => {
    it("requires authentication to upload", async () => {
      const res = await request(app)
        .post(`${BASE}/uploads/image`)
        .attach("image", Buffer.from("hello"), { filename: "x.txt", contentType: "text/plain" });
      expect(res.status).toBe(401);
    });

    it("rejects a non-image upload with 400", async () => {
      const res = await request(app)
        .post(`${BASE}/uploads/image`)
        .set("Authorization", bearer(alice.accessToken))
        .attach("image", Buffer.from("not an image"), { filename: "x.txt", contentType: "text/plain" });
      expect(res.status).toBe(400);
    });

    it("uploads an image and lets the owner delete it", async () => {
      const tinyPng = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
        "base64"
      );
      const uploaded = await request(app)
        .post(`${BASE}/uploads/image`)
        .set("Authorization", bearer(alice.accessToken))
        .attach("image", tinyPng, { filename: "test.png", contentType: "image/png" });
      expect(uploaded.status).toBe(200);
      const mediaId = uploaded.body.data.media.id;
      expect(mediaId).toBeTruthy();

      const removed = await request(app)
        .delete(`${BASE}/uploads/${mediaId}`)
        .set("Authorization", bearer(alice.accessToken));
      expect(removed.status).toBe(200);
    });
  });
});
