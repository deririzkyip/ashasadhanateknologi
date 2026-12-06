import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ensureSchema } from '../../../../lib/db';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads');
const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export async function GET(_request, context) {
  try {
    const params = await context.params;
    const segments = Array.isArray(params?.path) ? params.path : [];
    if (segments.length === 0 || segments.some((seg) => !seg || seg.includes('..') || seg.includes('\\'))) {
      return new NextResponse('Not found', { status: 404 });
    }

    const relPath = segments.join('/');
    const pool = await ensureSchema().catch(() => null);
    if (pool) {
      const { rows } = await pool.query(
        'SELECT mime_type, data FROM uploaded_files WHERE path = $1',
        [relPath]
      );
      if (rows[0]?.data) {
        return new NextResponse(rows[0].data, {
          status: 200,
          headers: {
            'Content-Type': rows[0].mime_type || 'image/png',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    }

    const filePath = path.resolve(UPLOAD_ROOT, ...segments);
    if (!filePath.startsWith(UPLOAD_ROOT + path.sep)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext];
    if (!contentType) {
      return new NextResponse('Unsupported media type', { status: 415 });
    }

    const buffer = await readFile(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
