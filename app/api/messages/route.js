import { NextResponse } from 'next/server';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { isAuthenticatedSession } from '../../../lib/auth';
import { ensureSchema } from '../../../lib/db';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

async function readLocalMessages() {
  try {
    const raw = await readFile(MESSAGES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalMessages(messages) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
}

function buildStats(messages) {
  const total = messages.length;
  const unread = messages.filter((item) => !item.read).length;
  return { total, unread, read: total - unread };
}

function mapDbRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    read: Boolean(row.is_read),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

async function fetchDbMessages(pool) {
  const { rows } = await pool.query(
    'SELECT id, name, email, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC'
  );
  return rows.map(mapDbRow);
}

export async function GET() {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }

  const pool = await ensureSchema().catch(() => null);
  if (pool) {
    const messages = await fetchDbMessages(pool);
    return NextResponse.json(
      { messages, stats: buildStats(messages), source: 'supabase' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const messages = await readLocalMessages();
  return NextResponse.json(
    { messages, stats: buildStats(messages), source: 'local' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = String(body?.name || '').trim().slice(0, 120);
    const email = String(body?.email || '').trim().slice(0, 160);
    const message = String(body?.message || '').trim().slice(0, 3000);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Nama lengkap, alamat email, dan pesan wajib diisi.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Format alamat email tidak valid.' },
        { status: 400 }
      );
    }

    const id = `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const createdAt = new Date().toISOString();

    const pool = await ensureSchema().catch(() => null);
    if (pool) {
      await pool.query(
        'INSERT INTO contact_messages (id, name, email, message, is_read, created_at) VALUES ($1, $2, $3, $4, FALSE, $5)',
        [id, name, email, message, createdAt]
      );
      return NextResponse.json({ ok: true, id, source: 'supabase' }, { status: 201 });
    }

    const messages = await readLocalMessages();
    const entry = { id, name, email, message, read: false, createdAt };
    await writeLocalMessages([entry, ...messages]);
    return NextResponse.json({ ok: true, id, source: 'local' }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengirim pesan. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const pool = await ensureSchema().catch(() => null);

  if (pool) {
    if (body?.markAllRead) {
      await pool.query('UPDATE contact_messages SET is_read = TRUE WHERE is_read = FALSE');
    } else {
      const id = String(body?.id || '');
      const read = Boolean(body?.read);
      await pool.query('UPDATE contact_messages SET is_read = $1 WHERE id = $2', [read, id]);
    }
    const messages = await fetchDbMessages(pool);
    return NextResponse.json({ messages, stats: buildStats(messages), source: 'supabase' });
  }

  const messages = await readLocalMessages();
  const next = body?.markAllRead
    ? messages.map((item) => ({ ...item, read: true }))
    : messages.map((item) => (item.id === String(body?.id || '') ? { ...item, read: Boolean(body?.read) } : item));
  await writeLocalMessages(next);
  return NextResponse.json({ messages: next, stats: buildStats(next), source: 'local' });
}

export async function DELETE(request) {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const id = String(body?.id || '');
  const pool = await ensureSchema().catch(() => null);

  if (pool) {
    await pool.query('DELETE FROM contact_messages WHERE id = $1', [id]);
    const messages = await fetchDbMessages(pool);
    return NextResponse.json({ messages, stats: buildStats(messages), source: 'supabase' });
  }

  const messages = await readLocalMessages();
  const next = messages.filter((item) => item.id !== id);
  await writeLocalMessages(next);
  return NextResponse.json({ messages: next, stats: buildStats(next), source: 'local' });
}
