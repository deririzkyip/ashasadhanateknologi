import { NextResponse } from 'next/server';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isAuthenticatedSession } from '../../../lib/auth';
import { ensureSchema } from '../../../lib/db';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');

async function readLocalContent() {
  try {
    const raw = await readFile(CONTENT_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeLocalContent(content) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(CONTENT_FILE, JSON.stringify(content, null, 2), 'utf8');
}

export async function GET() {
  try {
    const pool = await ensureSchema();
    if (pool) {
      const [rows] = await pool.execute('SELECT data FROM site_content WHERE id = ?', ['main']);
      const row = rows[0];
      const content = typeof row?.data === 'string' ? JSON.parse(row.data) : row?.data;
      return NextResponse.json(
        { content: content ?? null, source: 'mysql' },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }
  } catch {
    // Fallback to local file if database is temporarily unreachable.
  }

  const localData = await readLocalContent();
  return NextResponse.json(
    { content: localData, source: 'local' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PUT(request) {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Login admin diperlukan.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const content = body?.content;
  if (!content || typeof content !== 'object') {
    return NextResponse.json({ error: 'Data konten tidak valid.' }, { status: 400 });
  }

  try {
    const pool = await ensureSchema();
    if (pool) {
      await pool.execute(
        `INSERT INTO site_content (id, data)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE data = ?`,
        ['main', JSON.stringify(content), JSON.stringify(content)]
      );
      await pool.execute(
        'INSERT INTO content_history (content_snapshot) VALUES (?)',
        [JSON.stringify(content)]
      );
      return NextResponse.json({ ok: true, source: 'mysql' });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Gagal menyimpan konten ke MySQL.' },
      { status: 500 }
    );
  }

  await writeLocalContent(content);
  return NextResponse.json({ ok: true, source: 'local' });
}
