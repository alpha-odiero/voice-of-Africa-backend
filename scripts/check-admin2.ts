import "dotenv/config";
import jwt from "jsonwebtoken";

const adminUser = { id: "ce6d16e3-9768-4a27-9f93-70b8d6abf19b", email: "admin@voicesofafrica.example" };

async function main() {
  const token = jwt.sign(
    { sub: adminUser.id, email: adminUser.email, sid: "test-session", type: "access" },
    process.env.ACCESS_TOKEN_SECRET!,
    { expiresIn: "15m", issuer: "voices-of-africa-api", audience: "voices-of-africa" }
  );

  const res = await fetch("http://localhost:4000/api/v1/admin/stories?page=1&limit=20", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log("status:", res.status);
  console.log(JSON.stringify(await res.json()));
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
