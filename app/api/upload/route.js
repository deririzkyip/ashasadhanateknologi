import { NextResponse } from 'next/server';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { isAuthenticatedSession } from '../../../lib/auth';
import { ensureSchema } from '../../../lib/db';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads');
const ALLOWED_FOLDERS = new Set(['portfolio', 'blog', 'home']);
const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['image/avif', '.avif'],
]);
const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};
const ALLOWED_EXT = new Set(Object.keys(EXT_TO_MIME));
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function sanitizeBaseName(filename) {
  const base = path.basename(filename, path.extname(filename));
  const clean = base.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return clean || 'image';
}

function extractRelativePath(url) {
  if (typeof url !== 'string') return null;
  let rel = '';
  if (url.startsWith('/api/uploads/')) {
    rel = url.slice('/api/uploads/'.length);
  } else if (url.startsWith('/uploads/')) {
    rel = url.slice('/uploads/'.length);
  } else {
    return null;
  }
  const cleanRel = rel.split('?')[0].replace(/^\/+/, '').replace(/\\/g, '/');
  if (!cleanRel || cleanRel.includes('..')) return null;
  return cleanRel;
}

function resolveUploadFilePath(cleanRel) {
  if (!cleanRel) return null;
  const resolved = path.resolve(UPLOAD_ROOT, cleanRel);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) return null;
  return resolved;
}

export async function POST(request) {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid. Silakan login kembali.' }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const rawFolder = String(formData.get('folder') || 'portfolio').toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'portfolio';
    const entries = [...formData.getAll('files'), ...formData.getAll('file')].filter(
      (item) => item && typeof item === 'object' && typeof item.arrayBuffer === 'function'
    );

    if (entries.length === 0) {
      return NextResponse.json({ error: 'Tidak ada file gambar yang dikirim.' }, { status: 400 });
    }

    const pool = await ensureSchema().catch(() => null);
    const targetDir = path.join(UPLOAD_ROOT, folder);
    if (!pool) {
      await mkdir(targetDir, { recursive: true });
    }

    const uploaded = [];
    for (const file of entries) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `Ukuran "${file.name}" melebihi batas 10 MB.` },
          { status: 400 }
        );
      }

      const rawExt = path.extname(file.name || '').toLowerCase();
      const mimeExt = ALLOWED_MIME.get(file.type);
      const ext = ALLOWED_EXT.has(rawExt) ? rawExt : mimeExt;

      if (!ext || (!mimeExt && !ALLOWED_EXT.has(rawExt))) {
        return NextResponse.json(
          { error: `Format "${file.name}" tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.` },
          { status: 400 }
        );
      }

      const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const filename = `${unique}-${sanitizeBaseName(file.name || 'image')}${ext}`;
      const relPath = `${folder}/${filename}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = EXT_TO_MIME[ext] || file.type || 'image/png';

      if (pool) {
        await pool.query(
          `INSERT INTO uploaded_files (path, folder, mime_type, data)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (path) DO UPDATE SET mime_type = EXCLUDED.mime_type, data = EXCLUDED.data`,
          [relPath, folder, mimeType, buffer]
        );
      } else {
        await writeFile(path.join(targetDir, filename), buffer);
      }

      uploaded.push({
        name: file.name,
        url: `/api/uploads/${relPath}`,
      });
    }

    return NextResponse.json({ files: uploaded, source: pool ? 'supabase' : 'local' }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || 'Gagal mengunggah gambar ke server.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Sesi admin tidak valid. Silakan login kembali.' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const list = [];
    if (typeof body?.url === 'string') list.push(body.url);
    if (Array.isArray(body?.urls)) {
      for (const item of body.urls) {
        if (typeof item === 'string') list.push(item);
      }
    }

    const pool = await ensureSchema().catch(() => null);
    const deleted = [];

    for (const url of list) {
      const cleanRel = extractRelativePath(url);
      if (!cleanRel) continue;

      if (pool) {
        await pool.query('DELETE FROM uploaded_files WHERE path = $1', [cleanRel]);
      }

      const target = resolveUploadFilePath(cleanRel);
      if (target) {
        await unlink(target).catch(() => {});
      }
      deleted.push(url);
    }

    return NextResponse.json({ deleted });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || 'Gagal menghapus gambar di server.' },
      { status: 500 }
    );
  }
}
