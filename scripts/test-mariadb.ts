import "dotenv/config";
import mariadb from "mariadb";

const url = new URL(process.env.DATABASE_URL!);

async function tryConfig(label: string, cfg: any) {
  const pool = mariadb.createPool({ ...cfg, connectTimeout: 20000 });
  try {
    const conn = await pool.getConnection();
    const rows = await conn.query("SELECT VERSION() AS version");
    console.log(`[${label}] OK`, JSON.stringify(rows[0]));
    conn.release();
    return true;
  } catch (e: any) {
    console.log(`[${label}] FAIL`, e.message);
    return false;
  } finally {
    await pool.end();
  }
}

async function main() {
  const base = {
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
  };
  await tryConfig("no-ssl", base);
  await tryConfig("ssl-true", { ...base, ssl: true });
  await tryConfig("ssl-reject-false", { ...base, ssl: { rejectUnauthorized: false } });
}

main().then(() => process.exit(0));
