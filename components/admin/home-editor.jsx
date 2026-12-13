'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, RotateCcw } from 'lucide-react';
import Field from './field';
import { deleteServerImages } from './image-gallery-field';
import { hideAppLoading, showAppLoading } from '../loading-logo';

export default function HomeEditor({ content, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const pillars = Array.isArray(content.homePillars) && content.homePillars.length === 4
    ? content.homePillars
    : ['STRATEGY', 'DESIGN', 'TECHNOLOGY', 'GROWTH'];

  function updatePillar(index, value) {
    const next = [...pillars];
    next[index] = value;
    onChange('homePillars', next);
  }

  async function handleVisualUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    showAppLoading();
    setError('');
    try {
      const formData = new FormData();
      formData.append('folder', 'home');
      formData.append('files', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Gagal mengunggah foto beranda.');
      }
      const nextUrl = payload?.files?.[0]?.url;
      if (nextUrl) {
        if (content.homeVisualImage) {
          await deleteServerImages([content.homeVisualImage]).catch(() => {});
        }
        onChange('homeVisualImage', nextUrl);
      }
    } catch (err) {
      setError(err?.message || 'Gagal mengunggah foto beranda.');
    } finally {
      setUploading(false);
      window.setTimeout(hideAppLoading, 350);
    }
  }

  async function handleResetVisual() {
    if (content.homeVisualImage) {
      await deleteServerImages([content.homeVisualImage]).catch(() => {});
    }
    onChange('homeVisualImage', '');
  }

  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">02 / BERANDA</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Konten beranda</h3>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-xs font-extrabold tracking-[.12em] text-[var(--muted)]">BAGIAN UTAMA (HERO)</p>
        <Field label="Badge atas hero" value={content.homeBadge} onChange={(value) => onChange('homeBadge', value)} />
        <Field label="Judul utama" value={content.heroTitle} onChange={(value) => onChange('heroTitle', value)} />
        <Field label="Deskripsi utama" multiline value={content.heroText} onChange={(value) => onChange('heroText', value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Teks tombol utama" value={content.heroCta} onChange={(value) => onChange('heroCta', value)} />
          <Field label="Teks tombol layanan" value={content.homeSecondaryCta} onChange={(value) => onChange('homeSecondaryCta', value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Catatan bawah (baris 1)" value={content.homeNoteTitle} onChange={(value) => onChange('homeNoteTitle', value)} />
          <Field label="Catatan bawah (baris 2)" value={content.homeNoteSubtitle} onChange={(value) => onChange('homeNoteSubtitle', value)} />
        </div>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-xs font-extrabold tracking-[.12em] text-[var(--muted)]">FOTO &amp; KARTU VISUAL BERANDA</p>
        <div className="space-y-3 rounded-md border border-[var(--line)] bg-[var(--paper)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-[var(--ink)]">Foto kartu kanan beranda</p>
              <p className="text-xs text-[var(--muted)]">
                Unggah foto untuk mengganti ilustrasi bawaan (otomatis tersimpan di server).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                onChange={handleVisualUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--orange)] px-3 text-xs font-bold text-white transition hover:bg-[var(--orange-deep)] disabled:opacity-60"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                {uploading ? 'Mengunggah...' : content.homeVisualImage ? 'Ganti foto' : 'Unggah foto'}
              </button>
              {content.homeVisualImage ? (
                <button
                  type="button"
                  onClick={handleResetVisual}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--ink)] transition hover:border-red-400 hover:text-red-500"
                >
                  <RotateCcw size={13} />
                  Hapus &amp; pakai bawaan
                </button>
              ) : null}
            </div>
          </div>
          {error ? <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p> : null}
          {content.homeVisualImage ? (
            <div className="overflow-hidden rounded-md border border-[var(--line)] bg-[var(--surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.homeVisualImage}
                alt="Pratinjau foto beranda"
                className="max-h-48 w-full object-cover"
              />
            </div>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Label brand kartu" value={content.homeVisualBrand} onChange={(value) => onChange('homeVisualBrand', value)} />
          <Field label="Status kartu" value={content.homeVisualStatus} onChange={(value) => onChange('homeVisualStatus', value)} />
        </div>
        <Field label="Teks besar kartu visual" value={content.homeVisualHeadline} onChange={(value) => onChange('homeVisualHeadline', value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Label kotak melayang" value={content.homeVisualTagLabel} onChange={(value) => onChange('homeVisualTagLabel', value)} />
          <Field label="Judul kotak melayang" value={content.homeVisualTagTitle} onChange={(value) => onChange('homeVisualTagTitle', value)} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pillars.map((pillar, index) => (
            <Field key={index} label={`Pilar ${index + 1}`} value={pillar} onChange={(value) => updatePillar(index, value)} />
          ))}
        </div>
      </div>
    </section>
  );
}
