import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import request from "supertest";
import app from "../src/app";

const BASE = "/api/v1";
const DOMAIN = "verify.voicesofafrica";
const PASSWORD = "Str0ngPass!";
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

const u = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: u.hostname,
  port: Number(u.port || 4000),
  user: decodeURIComponent(u.username),
  password: decodeURIComponent(u.password),
  database: u.pathname.replace(/^\//, ""),
  connectionLimit: 5,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  ssl: { rejectUnauthorized: false },
});
const db = new PrismaClient({ adapter });

let failures = 0;
function check(name: string, cond: boolean, extra?: unknown) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + JSON.stringify(extra) : ""}`);
  if (!cond) failures += 1;
}

const bearer = (t: string) => `Bearer ${t}`;

async function register(email: string, username: string) {
  const reg = await request(app)
    .post(`${BASE}/auth/register`)
    .send({ email, username, password: PASSWORD, confirmPassword: PASSWORD });
  const login = await request(app).post(`${BASE}/auth/login`).send({ email, password: PASSWORD });
  return { token: login.body.data.accessToken as string, userId: login.body.data.user.id as string };
}

async function main() {
  const email = `verify-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@${DOMAIN}`;
  const username = `verify_${Math.random().toString(36).slice(2, 10)}`;
  const { token, userId } = await register(email, username);
  console.log("Registered new user:", email, "id:", userId);

  // --- Normal user: no writer access, no admin access -----------------------
  const before = await request(app).get(`${BASE}/users/me`).set("Authorization", bearer(token));
  check("new user roles = [USER]", JSON.stringify(before.body.data.user.roles) === JSON.stringify(["USER"]), before.body.data.user.roles);

  const createNoRole = await request(app)
    .post(`${BASE}/stories`)
    .set("Authorization", bearer(token))
    .send({ title: "Should fail", content: "<p>x</p>" });
  check("normal user cannot create stories (403)", createNoRole.status === 403, createNoRole.status);

  const adminBlocked = await request(app)
    .get(`${BASE}/admin/dashboard`)
    .set("Authorization", bearer(token));
  check("normal user cannot access admin dashboard (403)", adminBlocked.status === 403, adminBlocked.status);

  // --- Become a writer: immediate access ------------------------------------
  const apply = await request(app)
    .post(`${BASE}/writer-applications`)
    .set("Authorization", bearer(token))
    .send({ message: "I would like to write stories for the platform." });
  check("writer application returns 201", apply.status === 201, apply.status);
  check(
    "application status is APPROVED immediately (no pending)",
    apply.body.data.application.status === "APPROVED",
    apply.body.data.application.status
  );

  const me = await request(app).get(`${BASE}/users/me`).set("Authorization", bearer(token));
  check("AUTHOR role granted immediately", me.body.data.user.roles.includes("AUTHOR"), me.body.data.user.roles);

  const myApp = await request(app).get(`${BASE}/writer-applications/me`).set("Authorization", bearer(token));
  check("GET /writer-applications/me returns APPROVED", myApp.body.data.application.status === "APPROVED", myApp.body.data.application.status);

  const adminBlocked2 = await request(app)
    .get(`${BASE}/admin/dashboard`)
    .set("Authorization", bearer(token));
  check("new writer still cannot access admin dashboard (403)", adminBlocked2.status === 403, adminBlocked2.status);

  // --- Create + publish a story ----------------------------------------------
  const up = await request(app)
    .post(`${BASE}/uploads/cover`)
    .set("Authorization", bearer(token))
    .attach("image", TINY_PNG, { filename: "cover.png", contentType: "image/png" });
  check("cover upload works", up.status === 200, up.status);
  const coverMediaId = up.body.data.media.id as string;

  const created = await request(app)
    .post(`${BASE}/stories`)
    .set("Authorization", bearer(token))
    .send({ title: `Writer Flow Check ${Date.now()}`, content: "<p>Hello world from the new writer flow.</p>", coverMediaId });
  check("new writer can create a story (201)", created.status === 201, created.status);
  const storyId = created.body.data.story.id as string;

  const submitted = await request(app)
    .post(`${BASE}/stories/${storyId}/submit`)
    .set("Authorization", bearer(token));
  check("new writer can publish immediately", submitted.status === 200 && submitted.body.data.story.status === "PUBLISHED", { status: submitted.status, storyStatus: submitted.body.data.story?.status });

  const pub = await request(app).get(`${BASE}/stories/${storyId}`);
  check("published story visible publicly", pub.status === 200, pub.status);

  // --- Existing writer still works -------------------------------------------
  const existingLogin = await request(app)
    .post(`${BASE}/auth/login`)
    .send({ email: "author@voicesofafrica.example", password: "Author@123" });
  check("existing seeded writer can log in", existingLogin.status === 200, existingLogin.status);
  if (existingLogin.status === 200) {
    const existingToken = existingLogin.body.data.accessToken as string;
    const existingMe = await request(app).get(`${BASE}/users/me`).set("Authorization", bearer(existingToken));
    check("existing writer still has AUTHOR role", existingMe.body.data.user.roles.includes("AUTHOR"), existingMe.body.data.user.roles);
    const mine = await request(app).get(`${BASE}/stories/mine`).set("Authorization", bearer(existingToken));
    check("existing writer can access their stories", mine.status === 200, mine.status);
  }

  // --- Between Two Worlds appears exactly once -------------------------------
  const list = await request(app).get(`${BASE}/stories`);
  const btw = (list.body.data.items as Array<{ title: string }>).filter((s) => s.title === "Between Two Worlds");
  check("'Between Two Worlds' appears exactly once in published list", btw.length === 1, btw.length);

  const search = await request(app).get(`${BASE}/stories?search=Between%20Two%20Worlds`);
  const btwSearch = (search.body.data.items as Array<{ title: string }>).filter((s) => s.title === "Between Two Worlds");
  check("'Between Two Worlds' appears exactly once via search", btwSearch.length === 1, btwSearch.length);

  // --- Cleanup ----------------------------------------------------------------
  const emailLike = { endsWith: `@${DOMAIN}` } as const;
  await db.auditLog.deleteMany({ where: { user: { email: emailLike } } });
  await db.notification.deleteMany({ where: { recipient: { email: emailLike } } });
  await db.emailLog.deleteMany({ where: { recipient: { email: emailLike } } });
  await db.writerApplication.deleteMany({ where: { applicant: { email: emailLike } } });
  await db.storyLike.deleteMany({ where: { user: { email: emailLike } } });
  await db.readingHistory.deleteMany({ where: { user: { email: emailLike } } });
  await db.comment.deleteMany({ where: { author: { email: emailLike } } });
  await db.story.deleteMany({ where: { OR: [{ author: { email: emailLike } }, { creator: { email: emailLike } }] } });
  await db.media.deleteMany({ where: { uploader: { email: emailLike } } });
  await db.user.deleteMany({ where: { email: emailLike } });
  console.log("Cleanup done.");

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
