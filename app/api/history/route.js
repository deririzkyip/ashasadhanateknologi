import { NextResponse } from 'next/server';
import { isAuthenticatedSession } from '../../../lib/auth';
import { ensureSchema } from '../../../lib/db';

export async function GET() {
  if (!(await isAuthenticatedSession())) {
    return NextResponse.json({ error: 'Login admin diperlukan.' }, { status: 401 });
  }
  try {
    const pool = await ensureSchema();
    if (!pool) return NextResponse.json({ history: [] });
    const [rows] = await pool.execute(
      'SELECT id, content_snapshot, created_at FROM content_history ORDER BY created_at DESC LIMIT 30'
    );
    const history = rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    }));
    return NextResponse.json({ history });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || 'Gagal mengambil riwayat perubahan.' },
      { status: 500 }
    );
  }
}
