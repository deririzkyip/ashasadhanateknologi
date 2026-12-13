import fs from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';

const root = process.cwd();

async function readJson(relativePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(path.join(root, relativePath), 'utf8'));
  } catch {
    return fallback;
  }
}

async function main() {
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_DATABASE || !process.env.MYSQL_USER) {
    throw new Error('Konfigurasi MYSQL_* belum lengkap. Isi environment cPanel terlebih dahulu.');
  }

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    database: process.env.MYSQL_DATABASE,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD || '',
    charset: 'utf8mb4',
  });

  await connection.query(`
    CREATE TABLE IF NOT EXISTS site_content (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      data LONGTEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_contact_messages_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS uploaded_files (
      path VARCHAR(255) NOT NULL PRIMARY KEY,
      folder VARCHAR(32) NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      data LONGBLOB NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS content_history (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      content_snapshot LONGTEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_content_history_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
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

  const content = await readJson('data/site-content.json', null);
  if (content) {
    await connection.execute(
      `INSERT INTO site_content (id, data) VALUES ('main', ?)
       ON DUPLICATE KEY UPDATE data = ?`,
      [JSON.stringify(content), JSON.stringify(content)]
    );
  }

  const messages = await readJson('data/messages.json', []);
  for (const message of messages) {
    await connection.execute(
      `INSERT INTO contact_messages (id, name, email, message, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email),
         message = VALUES(message), is_read = VALUES(is_read), created_at = VALUES(created_at)`,
      [
        String(message.id),
        String(message.name || '').slice(0, 120),
        String(message.email || '').slice(0, 160),
        String(message.message || '').slice(0, 3000),
        Boolean(message.read),
        message.createdAt ? new Date(message.createdAt) : new Date(),
      ]
    );
  }

  const uploadRoot = path.join(root, 'public', 'uploads');
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.avif': 'image/avif',
  };

  async function migrateFolder(folder) {
    const folderPath = path.join(uploadRoot, folder);
    let names = [];
    try {
      names = await fs.readdir(folderPath);
    } catch {
      return;
    }
    for (const name of names) {
      const ext = path.extname(name).toLowerCase();
      if (!mimeTypes[ext]) continue;
      const relPath = `${folder}/${name}`;
      const data = await fs.readFile(path.join(folderPath, name));
      await connection.execute(
        `INSERT INTO uploaded_files (path, folder, mime_type, data)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE folder = VALUES(folder),
           mime_type = VALUES(mime_type), data = VALUES(data)`,
        [relPath, folder, mimeTypes[ext], data]
      );
    }
  }

  await migrateFolder('home');
  await migrateFolder('portfolio');
  await migrateFolder('blog');

  await connection.end();
  console.log('Migrasi ke MySQL selesai.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
