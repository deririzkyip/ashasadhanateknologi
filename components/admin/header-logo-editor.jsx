'use client';

import { useRef, useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import Brand from '../site/brand';
import Field from './field';

function resizeLogoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }
      const img = new window.Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxWidth = 420;
        const maxHeight = 160;
        const ratio = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export default function HeaderLogoEditor({ content, onChange }) {
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  async function handleLogoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await resizeLogoFile(file);
      onChange('logoSrc', dataUrl);
    } catch {
      setUploadError('File gambar tidak dapat diproses. Coba PNG, JPG, WebP, atau SVG.');
    }
    event.target.value = '';
  }

  return (
    <section className="admin-editor-section space-y-6">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">00 / HEADER, LOGO &amp; FOOTER</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Teks atas header &amp; logo situs</h3>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[var(--ink)]">Bar teks atas header</p>
            <p className="text-xs text-[var(--muted)]">Bar tipis paling atas di atas menu navigasi.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]">
            <input
              type="checkbox"
              checked={content.headerBarVisible ?? true}
              onChange={(event) => onChange('headerBarVisible', event.target.checked)}
              className="h-4 w-4 accent-[var(--orange)]"
            />
            Tampilkan
          </label>
        </div>
        <Field label="Label kiri (badge atas header)" value={content.headerBadge ?? ''} onChange={(value) => onChange('headerBadge', value)} />
        <Field label="Teks promo atas header" value={content.headerPromo ?? ''} onChange={(value) => onChange('headerPromo', value)} />
        <div>
          <Field
            label="Teks berjalan (marquee) kanan — opsional"
            value={content.headerTickerCustom ?? ''}
            onChange={(value) => onChange('headerTickerCustom', value)}
          />
          <p className="mt-1.5 text-xs text-[var(--muted)]">
            Kosongkan jika ingin otomatis menampilkan aktivitas pesanan/testimoni pelanggan.
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-sm font-bold text-[var(--ink)]">Logo header &amp; footer</p>
        <div className="rounded-md bg-[var(--navy)] p-4">
          <p className="mb-2 text-[10px] font-bold tracking-[.12em] text-white/60">PRATINJAU LOGO</p>
          <Brand
            dark
            logoSrc={content.logoSrc}
            brandName={content.brandName}
            brandTagline={content.brandTagline}
            showBrandText={content.showBrandText ?? true}
            onClick={(event) => event.preventDefault()}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleLogoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--orange)] px-3.5 text-xs font-bold text-white transition hover:bg-[var(--orange-deep)]"
          >
            <Upload size={14} />
            Unggah gambar logo
          </button>
          {content.logoSrc ? (
            <button
              type="button"
              onClick={() => onChange('logoSrc', '')}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--line)] px-3.5 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
            >
              <RotateCcw size={14} />
              Pakai logo SVG bawaan
            </button>
          ) : null}
        </div>
        {uploadError ? <p className="text-xs font-semibold text-red-600 dark:text-red-400">{uploadError}</p> : null}
        <Field
          label="Atau masukkan URL / path gambar logo"
          value={content.logoSrc ?? ''}
          onChange={(value) => onChange('logoSrc', value)}
        />
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]">
          <input
            type="checkbox"
            checked={content.showBrandText ?? true}
            onChange={(event) => onChange('showBrandText', event.target.checked)}
            className="h-4 w-4 accent-[var(--orange)]"
          />
          Tampilkan teks nama brand di samping gambar logo
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nama brand" value={content.brandName ?? ''} onChange={(value) => onChange('brandName', value)} />
          <Field label="Tagline brand" value={content.brandTagline ?? ''} onChange={(value) => onChange('brandTagline', value)} />
        </div>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-sm font-bold text-[var(--ink)]">Footer &amp; Kebijakan Privasi</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Label tombol footer"
            value={content.privacyPolicyLabel ?? 'Kebijakan Privasi'}
            onChange={(value) => onChange('privacyPolicyLabel', value)}
          />
          <Field
            label="Terakhir diperbarui (contoh: 30/Oktober/2026)"
            value={content.privacyPolicyUpdatedAt ?? '30/Oktober/2026'}
            onChange={(value) => onChange('privacyPolicyUpdatedAt', value)}
          />
        </div>
        <label className="block text-sm font-semibold text-[var(--ink)]">
          Isi kebijakan privasi
          <textarea
            rows={10}
            value={content.privacyPolicyBody ?? ''}
            onChange={(event) => onChange('privacyPolicyBody', event.target.value)}
            className="mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 text-sm leading-6 text-[var(--ink)] outline-none transition focus:border-[var(--orange)] focus:ring-2 focus:ring-[var(--orange)]/15"
          />
        </label>
        <Field label="Teks hak cipta" value={content.footerCopyright ?? ''} onChange={(value) => onChange('footerCopyright', value)} />
      </div>
    </section>
  );
}

