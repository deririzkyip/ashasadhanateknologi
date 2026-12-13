import mysql from 'mysql2/promise';

const globalForDb = globalThis;

export function isDatabaseConfigured() {
  return Boolean(
    process.env.MYSQL_HOST &&
    process.env.MYSQL_DATABASE &&
    process.env.MYSQL_USER
  );
}

export function getPool() {
  if (!isDatabaseConfigured()) return null;
  if (!globalForDb.__ashtMysqlPool) {
    globalForDb.__ashtMysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      database: process.env.MYSQL_DATABASE,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || '',
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
    });
  }
  return globalForDb.__ashtMysqlPool;
}

export async function ensureSchema() {
  const pool = getPool();
  if (!pool) return null;

  if (!globalForDb.__ashtSchemaReady) {
    globalForDb.__ashtSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_content (
          id VARCHAR(64) NOT NULL PRIMARY KEY,
          data LONGTEXT NOT NULL,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.query('ALTER TABLE site_content MODIFY COLUMN data LONGTEXT NOT NULL');
      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id VARCHAR(64) NOT NULL PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          email VARCHAR(160) NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_contact_messages_created_at (created_at),
          INDEX idx_contact_messages_is_read (is_read)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS uploaded_files (
          path VARCHAR(255) NOT NULL PRIMARY KEY,
          folder VARCHAR(32) NOT NULL,
          mime_type VARCHAR(100) NOT NULL,
          data LONGBLOB NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_uploaded_files_folder (folder)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS content_history (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          content_snapshot LONGTEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_content_history_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.query('ALTER TABLE content_history MODIFY COLUMN content_snapshot LONGTEXT NOT NULL');
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id CHAR(36) NOT NULL PRIMARY KEY,
          username VARCHAR(80) NOT NULL UNIQUE,
          password_hash CHAR(128) NOT NULL,
          password_salt CHAR(32) NOT NULL,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
    })().catch((error) => {
      globalForDb.__ashtSchemaReady = null;
      throw error;
    });
  }

  await globalForDb.__ashtSchemaReady;
  return pool;
}
