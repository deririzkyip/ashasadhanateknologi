import { Plus, Trash2 } from 'lucide-react';
import Field from './field';

export default function TestimonialsEditor({ testimonials, onUpdate, onAdd, onRemove }) {
  return (
    <section className="admin-editor-section">
      <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">08 / TESTIMONI</p>
      <h3 className="mt-2 mb-2 text-xl font-extrabold text-[var(--ink)]">Rating pelanggan</h3>
      <p className="mb-5 text-sm leading-6 text-[var(--muted)]">
        Data awal ditandai sebagai contoh. Ganti dengan ulasan pelanggan asli sebelum situs dipublikasikan.
      </p>
      <div className="space-y-4">
        {testimonials.map((item, index) => (
          <article key={item.id} className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--orange)]">Testimoni {index + 1}</span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Hapus testimoni ${item.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nama (boleh disensor)" value={item.name} onChange={(value) => onUpdate(item.id, 'name', value)} />
              <Field label="Usaha" value={item.business} onChange={(value) => onUpdate(item.id, 'business', value)} />
              <Field label="Layanan dipesan" value={item.service} onChange={(value) => onUpdate(item.id, 'service', value)} />
              <Field label="Rating (1-5)" type="number" value={item.rating} onChange={(value) => onUpdate(item.id, 'rating', Math.max(1, Math.min(5, Number(value) || 1)))} />
            </div>
            <div className="mt-3">
              <Field label="Ulasan" multiline value={item.quote} onChange={(value) => onUpdate(item.id, 'quote', value)} />
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-4 flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
      >
        <Plus size={16} />
        Tambah testimoni
      </button>
    </section>
  );
}
