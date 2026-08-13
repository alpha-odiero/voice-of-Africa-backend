import "dotenv/config";
import jwt from "jsonwebtoken";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const parsed = new URL(process.env.DATABASE_URL ?? "");
const adapter = new PrismaMariaDb({
  host: parsed.hostname,
  port: Number(parsed.port) || 4000,
  user: decodeURIComponent(parsed.username),
  password: decodeURIComponent(parsed.password),
  database: parsed.pathname.slice(1),
  connectionLimit: 5,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter });

const SESSION_ID_CLAIM = "sid";

async function main() {
  const adminUser = { id: "af140fc2-95de-4dce-a326-cfb541931727", email: "voiceofafrica@gmail.com" };

  const token = jwt.sign(
    { sub: adminUser.id, email: adminUser.email, [SESSION_ID_CLAIM]: "test-session", type: "access" },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: "15m", issuer: "voices-of-africa-api", audience: "voices-of-africa" }
  );

  const res = await fetch("http://localhost:4000/api/v1/admin/stories?page=1&limit=20", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log("ADMIN /stories status:", res.status);
  const body = (await res.json()) as {
    data?: { items?: Array<{ id: string; title: string; status: string; author?: { username?: string; displayName?: string | null } | null }> };
  };
  if (res.ok) {
    const items = body.data?.items ?? [];
    console.log("item count:", items.length);
    for (const s of items) console.log(JSON.stringify({ id: s.id, title: s.title, status: s.status, author: s.author?.username ?? s.author?.displayName }));
  } else {
    console.log(JSON.stringify(body));
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
