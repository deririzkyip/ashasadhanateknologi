import { Pool } from 'pg';

const globalForDb = globalThis;

export function isDatabaseConfigured() {
  const url = process.env.DATABASE_URL || '';
  return Boolean(
    url &&
      url.startsWith('postgres') &&
      !url.includes('[YOUR-DATABASE-PASSWORD]')
  );
}

export function getPool() {
  if (!isDatabaseConfigured()) return null;
  if (!globalForDb.__ashtPgPool) {
    globalForDb.__ashtPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForDb.__ashtPgPool;
}

export async function ensureSchema() {
  const pool = getPool();
  if (!pool) return null;

  if (!globalForDb.__ashtSchemaReady) {
    globalForDb.__ashtSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_content (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS uploaded_files (
          path TEXT PRIMARY KEY,
          folder TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          data BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      globalForDb.__ashtSchemaReady = null;
      throw err;
    });
  }

  await globalForDb.__ashtSchemaReady;
  return pool;
}
