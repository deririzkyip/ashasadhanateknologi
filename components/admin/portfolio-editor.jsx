import { Plus, Trash2 } from 'lucide-react';
import Field from './field';
import ImageGalleryField from './image-gallery-field';

export default function PortfolioEditor({
  content,
  onChange,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
  onAddImages,
  onRemoveImage,
  onReorderImage,
}) {
  const items = Array.isArray(content.portfolioItems) ? content.portfolioItems : [];

  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">05 / PORTOFOLIO</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Konten portofolio</h3>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <Field label="Label seksi" value={content.portfolioLabel} onChange={(value) => onChange('portfolioLabel', value)} />
        <Field label="Judul bagian" value={content.portfolioTitle} onChange={(value) => onChange('portfolioTitle', value)} />
        <Field label="Deskripsi bagian" multiline value={content.portfolioIntro} onChange={(value) => onChange('portfolioIntro', value)} />
      </div>

      <div className="space-y-4">
        {items.map((item, index) => (
          <article key={item.id || index} className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--orange)]">Proyek {index + 1}</span>
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                aria-label={`Hapus proyek ${item.title}`}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Judul proyek" value={item.title} onChange={(value) => onUpdateItem(item.id, 'title', value)} />
              <Field label="Kategori" value={item.category} onChange={(value) => onUpdateItem(item.id, 'category', value)} />
              <Field label="Nama klien" value={item.client} onChange={(value) => onUpdateItem(item.id, 'client', value)} />
              <Field label="Tahun" value={item.year} onChange={(value) => onUpdateItem(item.id, 'year', value)} />
            </div>
            <div className="mt-3">
              <Field label="Deskripsi proyek" multiline value={item.description} onChange={(value) => onUpdateItem(item.id, 'description', value)} />
            </div>
            <div className="mt-4 border-t border-[var(--line)] pt-4">
              <ImageGalleryField
                folder="portfolio"
                label="Gambar portofolio (otomatis tersimpan di server)"
                images={Array.isArray(item.images) ? item.images : []}
                onAddImages={(urls) => onAddImages(item.id, urls)}
                onRemoveImage={(imgIndex) => onRemoveImage(item.id, imgIndex)}
                onReorderImage={(fromIdx, toIdx) => onReorderImage(item.id, fromIdx, toIdx)}
              />
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddItem}
        className="flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
      >
        <Plus size={16} />
        Tambah proyek portofolio
      </button>
    </section>
  );
}
