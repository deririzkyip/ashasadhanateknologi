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
      const { rows } = await pool.query('SELECT data FROM site_content WHERE id = $1', ['main']);
      return NextResponse.json(
        { content: rows[0]?.data ?? null, source: 'supabase' },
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
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const content = body?.content;
  if (!content || typeof content !== 'object') {
    return NextResponse.json({ error: 'Data konten tidak valid.' }, { status: 400 });
  }

  try {
    const pool = await ensureSchema();
    if (pool) {
      await pool.query(
        `INSERT INTO site_content (id, data, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        ['main', JSON.stringify(content)]
      );
      return NextResponse.json({ ok: true, source: 'supabase' });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Gagal menyimpan konten ke Supabase.' },
      { status: 500 }
    );
  }

  await writeLocalContent(content);
  return NextResponse.json({ ok: true, source: 'local' });
}
