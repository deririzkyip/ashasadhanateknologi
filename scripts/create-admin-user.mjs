import crypto from 'node:crypto';
import mysql from 'mysql2/promise';

async function main() {
  const username = String(process.argv[2] || '').trim();
  if (!/^[a-zA-Z0-9._-]{3,80}$/.test(username)) {
    throw new Error('Gunakan: npm run admin:create -- nama-admin (3-80 karakter: huruf, angka, titik, _ atau -).');
  }
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_DATABASE || !process.env.MYSQL_USER) {
    throw new Error('Konfigurasi MYSQL_* belum lengkap pada environment Node.js.');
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

  const password = crypto.randomBytes(24).toString('base64url');
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');

  try {
    await connection.execute(
      `INSERT INTO admin_users (id, username, password_hash, password_salt)
       VALUES (?, ?, ?, ?)`,
      [crypto.randomUUID(), username, passwordHash, salt]
    );
  } finally {
    await connection.end();
  }

  console.log(`Admin berhasil dibuat.\nUsername: ${username}\nPassword sementara: ${password}\nSimpan password ini di tempat aman; password tidak dapat ditampilkan ulang.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
