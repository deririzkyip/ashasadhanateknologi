'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { hideAppLoading, showAppLoading } from '../loading-logo';

export async function deleteServerImages(urls) {
  const list = (Array.isArray(urls) ? urls : [urls]).filter(
    (url) => typeof url === 'string' && (url.startsWith('/api/uploads/') || url.startsWith('/uploads/'))
  );
  if (list.length === 0) return;
  await fetch('/api/upload', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ urls: list }),
  });
}

export default function ImageGalleryField({
  folder = 'portfolio',
  images = [],
  label = 'Galeri gambar',
  onAddImages,
  onRemoveImage,
  onReorderImage,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [deletingIdx, setDeletingIdx] = useState(null);
  const [error, setError] = useState('');

  async function handleFileChange(event) {
    const fileList = Array.from(event.target.files || []);
    event.target.value = '';
    if (fileList.length === 0) return;

    setUploading(true);
    showAppLoading();
    setError('');
    try {
      const formData = new FormData();
      formData.append('folder', folder);
      for (const file of fileList) {
        formData.append('files', file);
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Gagal mengunggah gambar ke server.');
      }

      const urls = (payload?.files || []).map((item) => item.url).filter(Boolean);
      if (urls.length > 0) {
        onAddImages(urls);
      }
    } catch (err) {
      setError(err?.message || 'Gagal mengunggah gambar ke server.');
    } finally {
      setUploading(false);
      window.setTimeout(hideAppLoading, 350);
    }
  }

  async function handleDelete(url, index) {
    setDeletingIdx(index);
    setError('');
    try {
      await deleteServerImages([url]);
      onRemoveImage(index);
    } catch {
      setError('Gagal menghapus gambar di server.');
    } finally {
      setDeletingIdx(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[var(--ink)]">{label}</span>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--orange)] px-3 text-xs font-bold text-white transition hover:bg-[var(--orange-deep)] disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {uploading ? 'Mengunggah...' : 'Upload gambar (bisa lebih dari 1)'}
          </button>
        </div>
      </div>

      {error ? <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p> : null}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {images.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="group relative overflow-hidden rounded-md border border-[var(--line)] bg-[var(--paper)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Gambar ${index + 1}`} className="aspect-[16/10] w-full object-cover" />
              {index === 0 ? (
                <span className="absolute left-1.5 top-1.5 rounded bg-[var(--navy)]/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  Cover
                </span>
              ) : null}
              <div className="flex items-center justify-between gap-1 border-t border-[var(--line)] bg-[var(--surface)] px-1.5 py-1">
                <div className="flex items-center gap-0.5">
                  {onReorderImage && index > 0 ? (
                    <button
                      type="button"
                      onClick={() => onReorderImage(index, index - 1)}
                      aria-label="Geser ke kiri"
                      title="Geser ke kiri"
                      className="flex h-6 w-6 items-center justify-center rounded text-[var(--muted)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    >
                      <ArrowLeft size={12} />
                    </button>
                  ) : null}
                  {onReorderImage && index < images.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => onReorderImage(index, index + 1)}
                      aria-label="Geser ke kanan"
                      title="Geser ke kanan"
                      className="flex h-6 w-6 items-center justify-center rounded text-[var(--muted)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    >
                      <ArrowRight size={12} />
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  disabled={deletingIdx === index}
                  onClick={() => handleDelete(src, index)}
                  aria-label={`Hapus gambar ${index + 1}`}
                  title="Hapus dari server"
                  className="inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  {deletingIdx === index ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-[var(--line)] bg-[var(--paper)] px-3 py-4 text-center text-xs text-[var(--muted)]">
          Belum ada gambar. Klik &ldquo;Upload gambar&rdquo; untuk mengunggah satu atau beberapa foto ke server.
        </p>
      )}
    </div>
  );
}

