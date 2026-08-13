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
    const rules: Array<{ TABLE_NAME: string; COLUMN_NAME: string; DELETE_RULE: string }> = await prisma.$queryRawUnsafe(
      "SELECT TABLE_NAME, COLUMN_NAME, DELETE_RULE FROM information_schema.KEY_COLUMN_USAGE WHERE REFERENCED_TABLE_NAME = 'users' AND TABLE_SCHEMA = DATABASE() AND DELETE_RULE <> 'SET NULL'"
    );
    for (const r of rules) console.log(`${r.TABLE_NAME}.${r.COLUMN_NAME} delete=${r.DELETE_RULE}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
