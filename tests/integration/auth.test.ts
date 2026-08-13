import type { Response } from "supertest";
import request from "supertest";
import app from "../../src/app";
import { prisma } from "../../src/config/database";
import { cleanupTestDomainUsers } from "../helpers/cleanup";
import { clearSentEmails, sentEmails } from "../../src/emails/mailer";

const AUTH_BASE = "/api/v1/auth";
const TEST_EMAIL_DOMAIN = "test.voicesofafrica";
const PASSWORD = "Str0ngPass!";

const uniqueEmail = (): string =>
  `auth-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@${TEST_EMAIL_DOMAIN}`;

/** Extracts "refreshToken=..." from a response's Set-Cookie header. */
function refreshCookie(res: Response): string {
  const setCookie = res.headers["set-cookie"];
  if (!setCookie) throw new Error("Response did not set a cookie");
  const raw = Array.isArray(setCookie) ? setCookie[0] : String(setCookie);
  return raw.split(";")[0];
}

function tokenFromEmail(email: string, subjectContains: string): string {
  const sent = sentEmails.find((e) => e.to === email && e.subject.includes(subjectContains));
  expect(sent).toBeDefined();
  const url = new URL(sent!.url!);
  const token = url.searchParams.get("token");
  expect(token).toBeTruthy();
  return token!;
}

interface TestUser {
  email: string;
  username: string;
  password: string;
  verificationToken?: string;
}

/** Registers a fresh test user and returns its credentials + verification token. */
async function registerUser(overrides: Partial<Record<string, unknown>> = {}): Promise<TestUser> {
  const email = uniqueEmail();
  const username = `user_${Math.random().toString(36).slice(2, 10)}`;
  const payload = {
    email,
    username,
    password: PASSWORD,
    confirmPassword: PASSWORD,
    ...overrides,
  };
  const res = await request(app).post(`${AUTH_BASE}/register`).send(payload);
  expect(res.status).toBe(201);
  const verificationToken = tokenFromEmail(email, "Verify");
  return { email, username, password: PASSWORD, verificationToken };
}

async function loginAs(email: string, password: string): Promise<Response> {
  return request(app).post(`${AUTH_BASE}/login`).send({ email, password });
}

beforeEach(() => {
  clearSentEmails();
});

afterAll(async () => {
  await cleanupTestDomainUsers(prisma, TEST_EMAIL_DOMAIN);
  await prisma.$disconnect();
});

describe("Module 1 — Authentication API", () => {
  describe("POST /auth/register", () => {
    it("creates an account, never exposes the password hash, and emails a verification link", async () => {
      const email = uniqueEmail();
      const res = await request(app).post(`${AUTH_BASE}/register`).send({
        email,
        username: "jane_doe",
        displayName: "Jane Doe",
        password: PASSWORD,
        confirmPassword: PASSWORD,
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/Account created/i);
      expect(res.body.data.user).toMatchObject({ email });
      expect(res.body.data.user.email).toBe(email);
      expect(res.body.data.user).not.toHaveProperty("passwordHash");
      expect(res.body.data.user.profile).toMatchObject({ username: "jane_doe" });
      expect(sentEmails.some((e) => e.subject.includes("Verify"))).toBe(true);
    });

    it("rejects a duplicate email with 409", async () => {
      const user = await registerUser();
      const res = await request(app).post(`${AUTH_BASE}/register`).send({
        email: user.email,
        username: "other_name",
        password: PASSWORD,
        confirmPassword: PASSWORD,
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/email already exists/i);
    });

    it("rejects a duplicate username with 409", async () => {
      const user = await registerUser();
      const res = await request(app).post(`${AUTH_BASE}/register`).send({
        email: uniqueEmail(),
        username: user.username,
        password: PASSWORD,
        confirmPassword: PASSWORD,
      });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/username/i);
    });

    it("returns per-field errors for an invalid password", async () => {
      const res = await request(app).post(`${AUTH_BASE}/register`).send({
        email: uniqueEmail(),
        username: "weakpass",
        password: "short",
        confirmPassword: "short",
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.length).toBeGreaterThan(0);
      expect(res.body.errors[0]).toHaveProperty("field");
    });

    it("rejects mismatched passwords", async () => {
      const res = await request(app).post(`${AUTH_BASE}/register`).send({
        email: uniqueEmail(),
        username: "mismatch",
        password: PASSWORD,
        confirmPassword: `${PASSWORD}2`,
      });

      expect(res.status).toBe(400);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "confirmPassword" })])
      );
    });
  });

  describe("POST /auth/login", () => {
    it("returns an access token and sets a refresh cookie", async () => {
      const user = await registerUser();
      const res = await loginAs(user.email, user.password);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeTruthy();
      expect(res.body.data.user.email).toBe(user.email);
      expect(res.body.data.user.isEmailVerified).toBe(false);
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    it("rejects an unknown email with a generic 401", async () => {
      const res = await loginAs(`${uniqueEmail()}`, PASSWORD);
      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid email or password");
    });

    it("rejects a wrong password with 401 and records the failed attempt", async () => {
      const user = await registerUser();
      const res = await loginAs(user.email, "WrongPass1");
      expect(res.status).toBe(401);

      const dbUser = await prisma.user.findUniqueOrThrow({
        where: { email: user.email },
        select: { failedLoginAttempts: true },
      });
      expect(dbUser.failedLoginAttempts).toBe(1);
    });

    it("locks the account after 5 consecutive failed attempts", async () => {
      const user = await registerUser();
      for (let i = 0; i < 5; i++) {
        const res = await loginAs(user.email, "WrongPass1");
        expect(res.status).toBe(401);
      }
      const locked = await loginAs(user.email, PASSWORD);
      expect(locked.status).toBe(429);
      expect(locked.body.message).toMatch(/locked/i);
    });
  });

  describe("POST /auth/refresh", () => {
    it("rotates the refresh token and invalidates the old one", async () => {
      const user = await registerUser();
      const login = await loginAs(user.email, user.password);
      const cookie1 = refreshCookie(login);

      const res1 = await request(app).post(`${AUTH_BASE}/refresh`).set("Cookie", cookie1);
      expect(res1.status).toBe(200);
      const cookie2 = refreshCookie(res1);
      expect(cookie2).not.toBe(cookie1);

      // Reusing the old (rotated) token must fail.
      const reuse = await request(app).post(`${AUTH_BASE}/refresh`).set("Cookie", cookie1);
      expect(reuse.status).toBe(401);
    });

    it("returns 401 without a cookie", async () => {
      const res = await request(app).post(`${AUTH_BASE}/refresh`);
      expect(res.status).toBe(401);
    });
  });

  describe("POST /auth/logout", () => {
    it("revokes the session so the refresh token can no longer be used", async () => {
      const user = await registerUser();
      const login = await loginAs(user.email, user.password);
      const cookie = refreshCookie(login);

      const out = await request(app).post(`${AUTH_BASE}/logout`).set("Cookie", cookie);
      expect(out.status).toBe(204);

      const refresh = await request(app).post(`${AUTH_BASE}/refresh`).set("Cookie", cookie);
      expect(refresh.status).toBe(401);
    });
  });

  describe("POST /auth/verify-email", () => {
    it("verifies the email with the emailed single-use token", async () => {
      const user = await registerUser();
      const res = await request(app)
        .post(`${AUTH_BASE}/verify-email`)
        .send({ token: user.verificationToken });

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe(user.email);

      const login = await loginAs(user.email, user.password);
      expect(login.body.data.user.isEmailVerified).toBe(true);
    });

    it("rejects an invalid token", async () => {
      const res = await request(app)
        .post(`${AUTH_BASE}/verify-email`)
        .send({ token: "not-a-real-token" });
      expect(res.status).toBe(400);
    });

    it("rejects a token that has already been consumed", async () => {
      const user = await registerUser();
      await request(app).post(`${AUTH_BASE}/verify-email`).send({ token: user.verificationToken });
      const again = await request(app)
        .post(`${AUTH_BASE}/verify-email`)
        .send({ token: user.verificationToken });
      expect(again.status).toBe(400);
    });
  });

  describe("POST /auth/forgot-password", () => {
    it("sends a reset email and always responds 200 (no enumeration)", async () => {
      const user = await registerUser();
      const res = await request(app).post(`${AUTH_BASE}/forgot-password`).send({ email: user.email });
      expect(res.status).toBe(200);
      expect(tokenFromEmail(user.email, "Reset")).toBeTruthy();

      const unknown = await request(app)
        .post(`${AUTH_BASE}/forgot-password`)
        .send({ email: `${uniqueEmail()}` });
      expect(unknown.status).toBe(200);
      expect(unknown.body.message).toMatch(/If an account exists/i);
    });
  });

  describe("POST /auth/reset-password", () => {
    it("sets a new password and revokes existing sessions", async () => {
      const user = await registerUser();
      const login = await loginAs(user.email, user.password);
      const cookie = refreshCookie(login);

      await request(app).post(`${AUTH_BASE}/forgot-password`).send({ email: user.email });
      const resetToken = tokenFromEmail(user.email, "Reset");

      const newPassword = "BrandNew@99";
      const reset = await request(app).post(`${AUTH_BASE}/reset-password`).send({
        token: resetToken,
        password: newPassword,
        confirmPassword: newPassword,
      });
      expect(reset.status).toBe(200);

      const oldPw = await loginAs(user.email, user.password);
      expect(oldPw.status).toBe(401);

      const newPw = await loginAs(user.email, newPassword);
      expect(newPw.status).toBe(200);

      // Old refresh token was revoked.
      const refresh = await request(app).post(`${AUTH_BASE}/refresh`).set("Cookie", cookie);
      expect(refresh.status).toBe(401);
    });

    it("rejects an invalid reset token", async () => {
      const res = await request(app).post(`${AUTH_BASE}/reset-password`).send({
        token: "bogus-token",
        password: PASSWORD,
        confirmPassword: PASSWORD,
      });
      expect(res.status).toBe(400);
    });
  });

  describe("POST /auth/change-password", () => {
    it("requires authentication", async () => {
      const res = await request(app).post(`${AUTH_BASE}/change-password`).send({
        currentPassword: PASSWORD,
        password: "Another@123",
        confirmPassword: "Another@123",
      });
      expect(res.status).toBe(401);
    });

    it("rejects a wrong current password", async () => {
      const user = await registerUser();
      const login = await loginAs(user.email, user.password);

      const res = await request(app)
        .post(`${AUTH_BASE}/change-password`)
        .set("Authorization", `Bearer ${login.body.data.accessToken}`)
        .send({ currentPassword: "WrongPass1", password: "Another@123", confirmPassword: "Another@123" });
      expect(res.status).toBe(400);
    });

    it("changes the password and keeps the current session valid", async () => {
      const user = await registerUser();
      const login = await loginAs(user.email, user.password);
      const accessToken = login.body.data.accessToken as string;
      const cookie = refreshCookie(login);

      const newPassword = "Changed@456";
      const change = await request(app)
        .post(`${AUTH_BASE}/change-password`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ currentPassword: user.password, password: newPassword, confirmPassword: newPassword });
      expect(change.status).toBe(200);

      const oldPw = await loginAs(user.email, user.password);
      expect(oldPw.status).toBe(401);

      const newPw = await loginAs(user.email, newPassword);
      expect(newPw.status).toBe(200);

      // The current session was NOT revoked by the change.
      const refresh = await request(app).post(`${AUTH_BASE}/refresh`).set("Cookie", cookie);
      expect(refresh.status).toBe(200);
    });
  });

  describe("Response envelope & validation", () => {
    it("returns 404 for unknown routes with the standard error envelope", async () => {
      const res = await request(app).get("/api/v1/nope");
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: expect.stringMatching(/not found/i),
        errors: [],
      });
    });

    it("returns the standard success envelope on the health check", async () => {
      const res = await request(app).get("/api/v1/health");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("ok");
    });
  });
});
