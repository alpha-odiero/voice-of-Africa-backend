import request from "supertest";
import app from "../../src/app";
import { prisma } from "../../src/config/database";
import { cleanupTestDomainUsers } from "../helpers/cleanup";

const BASE = "/api/v1";
const TEST_EMAIL_DOMAIN = "test.voicesofafrica";
const PASSWORD = "Str0ngPass!";

const uniqueEmail = (): string =>
  `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@${TEST_EMAIL_DOMAIN}`;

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

let admin: TestAccount;
let alice: TestAccount;
let bob: TestAccount;

beforeAll(async () => {
  admin = await createAccount(`admin_${Date.now()}`);
  await promoteToAdmin(admin.id);
  alice = await createAccount();
  bob = await createAccount();
});

afterAll(async () => {
  await cleanupTestDomainUsers(prisma, TEST_EMAIL_DOMAIN);
  await prisma.$disconnect();
});

describe("Module 2 — Users API", () => {
  describe("GET /users/me", () => {
    it("returns the current user with roles and no password hash", async () => {
      const res = await request(app)
        .get(`${BASE}/users/me`)
        .set("Authorization", `Bearer ${alice.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(alice.email);
      expect(res.body.data.user.roles).toContain("USER");
      expect(res.body.data.user).not.toHaveProperty("passwordHash");
      expect(res.body.data.user.profile.username).toBe(alice.username);
    });

    it("rejects requests without a token", async () => {
      const res = await request(app).get(`${BASE}/users/me`);
      expect(res.status).toBe(401);
    });
  });

  describe("PATCH /users/me", () => {
    it("updates the caller's own profile", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", `Bearer ${alice.accessToken}`)
        .send({ displayName: "Alice Updated", bio: "Hello from tests", location: "Nairobi" });

      expect(res.status).toBe(200);
      expect(res.body.data.user.profile.displayName).toBe("Alice Updated");
      expect(res.body.data.user.profile.bio).toBe("Hello from tests");
    });

    it("rejects an empty body", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", `Bearer ${alice.accessToken}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it("returns 409 when the username is already taken", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/me`)
        .set("Authorization", `Bearer ${alice.accessToken}`)
        .send({ username: bob.username });
      expect(res.status).toBe(409);
    });
  });

  describe("GET /users/:id (public)", () => {
    it("returns a public profile by username without exposing the email", async () => {
      const res = await request(app).get(`${BASE}/users/${bob.username}`);
      expect(res.status).toBe(200);
      expect(res.body.data.profile.username).toBe(bob.username);
      expect(res.body.data.profile).not.toHaveProperty("email");
      expect(res.body.data.profile.roles).toContain("USER");
    });

    it("returns 404 for an unknown user", async () => {
      const res = await request(app).get(`${BASE}/users/ghost_${Date.now()}`);
      expect(res.status).toBe(404);
    });
  });

  describe("GET /users (admin)", () => {
    it("returns 403 for a non-admin", async () => {
      const res = await request(app)
        .get(`${BASE}/users`)
        .set("Authorization", `Bearer ${alice.accessToken}`);
      expect(res.status).toBe(403);
    });

    it("returns a paginated list for an admin", async () => {
      const res = await request(app)
        .get(`${BASE}/users?page=1&limit=5`)
        .set("Authorization", `Bearer ${admin.accessToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.total).toBeGreaterThanOrEqual(1);
      expect(res.body.data.pagination.totalPages).toBeGreaterThanOrEqual(1);
    });
  });

  describe("PATCH /users/:id (admin)", () => {
    it("adds a role to a user", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/${bob.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`)
        .send({ roles: ["USER", "AUTHOR"] });
      expect(res.status).toBe(200);
      expect(res.body.data.user.roles).toContain("AUTHOR");

      const publicProfile = await request(app).get(`${BASE}/users/${bob.username}`);
      expect(publicProfile.body.data.profile.roles).toContain("AUTHOR");
    });

    it("rejects an admin changing their own roles", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/${admin.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`)
        .send({ roles: ["USER"] });
      expect(res.status).toBe(400);
    });

    it("rejects an admin deactivating their own account", async () => {
      const res = await request(app)
        .patch(`${BASE}/users/${admin.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`)
        .send({ isActive: false });
      expect(res.status).toBe(400);
    });

    it("lets one admin demote another admin, who then loses access", async () => {
      const secondAdmin = await createAccount();
      await promoteToAdmin(secondAdmin.id);

      const demote = await request(app)
        .patch(`${BASE}/users/${secondAdmin.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`)
        .send({ roles: ["USER"] });
      expect(demote.status).toBe(200);

      const forbidden = await request(app)
        .get(`${BASE}/users`)
        .set("Authorization", `Bearer ${secondAdmin.accessToken}`);
      expect(forbidden.status).toBe(403);
    });
  });

  describe("DELETE /users/:id (admin)", () => {
    it("rejects an admin deleting their own account", async () => {
      const res = await request(app)
        .delete(`${BASE}/users/${admin.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`);
      expect(res.status).toBe(400);
    });

    it("soft-deletes a user and revokes access immediately", async () => {
      const charlie = await createAccount();

      const del = await request(app)
        .delete(`${BASE}/users/${charlie.id}`)
        .set("Authorization", `Bearer ${admin.accessToken}`);
      expect(del.status).toBe(204);

      const me = await request(app)
        .get(`${BASE}/users/me`)
        .set("Authorization", `Bearer ${charlie.accessToken}`);
      expect(me.status).toBe(401);

      const publicProfile = await request(app).get(`${BASE}/users/${charlie.username}`);
      expect(publicProfile.status).toBe(404);
    });
  });
});
