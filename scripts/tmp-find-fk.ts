import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { dbConfig } from "../src/config/env";

async function main() {
  const adapter = new PrismaMariaDb({
    host: dbConfig.host, port: dbConfig.port, user: dbConfig.user,
    password: dbConfig.password, database: dbConfig.database,
    connectionLimit: 5, connectTimeout: 60000, acquireTimeout: 60000, ssl: dbConfig.ssl,
  });
  const prisma = new PrismaClient({ adapter });
  try {
    const fks: Array<{ TABLE_NAME: string; COLUMN_NAME: string }> = await prisma.$queryRawUnsafe(
      "SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE REFERENCED_TABLE_NAME = 'users' AND TABLE_SCHEMA = DATABASE()"
    );
    for (const fk of fks) {
      const col = fk.COLUMN_NAME as string;
      const rows: Array<{ n: bigint }> = await prisma.$queryRawUnsafe(
        `SELECT COUNT(*) AS n FROM \`${fk.TABLE_NAME}\` t JOIN users u ON u.id = t.\`${col}\` WHERE u.email LIKE '%@sec.voicesofafrica'`
      );
      if (Number(rows[0].n) > 0) {
        console.log(`${fk.TABLE_NAME}.${col} -> ${Number(rows[0].n)} rows`);
      }
    }
    const orphans: Array<{ n: bigint }> = await prisma.$queryRawUnsafe(
      "SELECT COUNT(*) AS n FROM users WHERE email LIKE '%@sec.voicesofafrica'"
    );
    console.log(`leftover test users: ${Number(orphans[0].n)}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
