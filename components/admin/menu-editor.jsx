import { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import Field from './field';

const CORE_MENU_TABS = new Set(['home', 'about', 'services', 'portfolio', 'blog', 'contact']);

export default function MenuEditor({ menus, onUpdate, onAdd, onRemove, onSelectTab }) {
  const [newTitle, setNewTitle] = useState('');

  function addMenu(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    onAdd(title);
    setNewTitle('');
  }

  return (
    <section className="admin-editor-section">
      <div className="mb-5">
        <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">01 / NAVIGASI</p>
        <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Kelola menu situs</h3>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Ubah nama menu di navigasi atau klik &ldquo;Edit isi menu&rdquo; untuk mengubah seluruh konten tiap halaman.
        </p>
      </div>
      <div className="space-y-3">
        {menus.map((menu, index) => {
          const isCoreMenu = CORE_MENU_TABS.has(menu.id);
          return (
            <div key={menu.id} className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <Field
                    label={`Nama menu ${index + 1}`}
                    value={menu.title}
                    onChange={(value) => onUpdate(index, 'title', value)}
                  />
                </div>
                {isCoreMenu && onSelectTab ? (
                  <button
                    type="button"
                    onClick={() => onSelectTab(menu.id)}
                    className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)] sm:w-auto"
                  >
                    Edit isi menu
                    <ArrowRight size={13} />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onRemove(menu.id)}
                  aria-label={`Hapus ${menu.title}`}
                  title="Hapus menu"
                  className="flex h-10 w-full shrink-0 items-center justify-center rounded-md border border-[var(--line)] text-[var(--muted)] transition hover:border-red-400 hover:text-red-500 sm:mb-0.5 sm:w-10"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {!isCoreMenu && (
                <div className="mt-3 space-y-3 border-t border-[var(--line)] pt-3">
                  <Field
                    label="Label atas halaman (opsional)"
                    value={menu.eyebrow ?? ''}
                    onChange={(value) => onUpdate(index, 'eyebrow', value)}
                  />
                  <Field
                    label="Isi halaman"
                    multiline
                    value={menu.body ?? ''}
                    onChange={(value) => onUpdate(index, 'body', value)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <form onSubmit={addMenu} className="mt-4 flex items-end gap-2">
        <div className="flex-1">
          <Field label="Nama menu baru" value={newTitle} onChange={setNewTitle} />
        </div>
        <button
          type="submit"
          aria-label="Tambah menu"
          title="Tambah menu"
          className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--orange)] text-white transition hover:bg-[var(--orange-deep)]"
        >
          <Plus size={18} />
        </button>
      </form>
    </section>
  );
}
