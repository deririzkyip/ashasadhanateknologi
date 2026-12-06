import { Plus, Trash2 } from 'lucide-react';
import Field from './field';
import ImageGalleryField from './image-gallery-field';

export default function BlogEditor({
  content,
  onChange,
  onUpdatePost,
  onAddPost,
  onRemovePost,
  onAddImages,
  onRemoveImage,
  onReorderImage,
}) {
  const posts = Array.isArray(content.blogPosts) ? content.blogPosts : [];

  return (
    <section className="admin-editor-section space-y-5">
      <div>
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">06 / BLOG</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Konten blog &amp; artikel</h3>
      </div>

      <div className="space-y-4 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
        <Field label="Label seksi" value={content.blogLabel} onChange={(value) => onChange('blogLabel', value)} />
        <Field label="Judul bagian" value={content.blogTitle} onChange={(value) => onChange('blogTitle', value)} />
        <Field label="Deskripsi bagian" multiline value={content.blogIntro} onChange={(value) => onChange('blogIntro', value)} />
      </div>

      <div className="space-y-4">
        {posts.map((post, index) => (
          <article key={post.id || index} className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--orange)]">Artikel {index + 1}</span>
              <button
                type="button"
                onClick={() => onRemovePost(post.id)}
                aria-label={`Hapus artikel ${post.title}`}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="space-y-3">
              <Field label="Judul artikel" value={post.title} onChange={(value) => onUpdatePost(post.id, 'title', value)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Kategori" value={post.category} onChange={(value) => onUpdatePost(post.id, 'category', value)} />
                <Field label="Tanggal terbit" value={post.date} onChange={(value) => onUpdatePost(post.id, 'date', value)} />
              </div>
              <Field label="Ringkasan" multiline value={post.summary} onChange={(value) => onUpdatePost(post.id, 'summary', value)} />
              <Field label="Isi artikel lengkap" multiline value={post.body} onChange={(value) => onUpdatePost(post.id, 'body', value)} />
            </div>
            <div className="mt-4 border-t border-[var(--line)] pt-4">
              <ImageGalleryField
                folder="blog"
                label="Gambar artikel (otomatis tersimpan di server)"
                images={Array.isArray(post.images) ? post.images : []}
                onAddImages={(urls) => onAddImages(post.id, urls)}
                onRemoveImage={(imgIndex) => onRemoveImage(post.id, imgIndex)}
                onReorderImage={(fromIdx, toIdx) => onReorderImage(post.id, fromIdx, toIdx)}
              />
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddPost}
        className="flex h-10 items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
      >
        <Plus size={16} />
        Tambah artikel blog
      </button>
    </section>
  );
}
