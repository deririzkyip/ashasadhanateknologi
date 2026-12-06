import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import Field from './field';

const ICON_OPTIONS = [
  ['blocks', 'Blok / Sistem'],
  ['globe', 'Globe / Web'],
  ['panels', 'Panel / Company Profile'],
  ['shop', 'Belanja / Toko Online'],
  ['code', 'Kode / Custom'],
  ['pen', 'Desain'],
  ['layout', 'Dashboard'],
];

export default function ServicesEditor({ content, onChange, onUpdateService, onAddService, onRemoveService }) {
  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">04 / LAYANAN</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Kelola layanan</h3>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <Field label="Label seksi" value={content.serviceLabel} onChange={(value) => onChange('serviceLabel', value)} />
        <Field label="Judul bagian" value={content.serviceTitle} onChange={(value) => onChange('serviceTitle', value)} />
        <Field label="Deskripsi bagian" multiline value={content.serviceIntro} onChange={(value) => onChange('serviceIntro', value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Label kartu ajakan" value={content.serviceCtaLabel} onChange={(value) => onChange('serviceCtaLabel', value)} />
          <Field label="Judul kartu ajakan" value={content.serviceCtaTitle} onChange={(value) => onChange('serviceCtaTitle', value)} />
        </div>
      </div>

      <div className="space-y-3">
        {content.services.map((service, index) => (
          <details key={`${service.title}-${index}`} className="group rounded-md border border-[var(--line)] bg-[var(--surface)]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 text-sm font-bold text-[var(--ink)]">
              {service.title}
              <ChevronDown size={16} className="text-[var(--muted)] transition group-open:rotate-180" />
            </summary>
            <div className="space-y-3 border-t border-[var(--line)] px-3 pb-3 pt-2">
              <Field label="Nama layanan" value={service.title} onChange={(value) => onUpdateService(index, 'title', value)} />
              <Field label="Deskripsi layanan" multiline value={service.description} onChange={(value) => onUpdateService(index, 'description', value)} />
              <label className="block text-sm font-semibold text-[var(--ink)]">
                Ikon
                <select
                  value={service.icon || 'code'}
                  onChange={(event) => onUpdateService(index, 'icon', event.target.value)}
                  className="mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--orange)]"
                >
                  {ICON_OPTIONS.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => onRemoveService(index)}
                className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400"
              >
                <Trash2 size={14} />
                Hapus layanan
              </button>
            </div>
          </details>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddService}
        className="flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
      >
        <Plus size={16} />
        Tambah layanan
      </button>
    </section>
  );
}
