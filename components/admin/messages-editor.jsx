'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCheck, Mail, MailOpen, RefreshCw, Trash2 } from 'lucide-react';

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

export default function MessagesEditor({ onUnreadChange }) {
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/messages', { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Gagal memuat pesan.');
      }
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      const nextStats = data.stats || { total: 0, unread: 0, read: 0 };
      setStats(nextStats);
      if (onUnreadChange) onUnreadChange(nextStats.unread);
    } catch (err) {
      setError(err?.message || 'Gagal memuat pesan.');
    } finally {
      setLoading(false);
    }
  }, [onUnreadChange]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  async function toggleRead(item, nextRead) {
    const response = await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, read: nextRead }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setMessages(data.messages || []);
      setStats(data.stats || { total: 0, unread: 0, read: 0 });
      if (onUnreadChange) onUnreadChange(data.stats?.unread ?? 0);
    }
  }

  async function markAllRead() {
    const response = await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setMessages(data.messages || []);
      setStats(data.stats || { total: 0, unread: 0, read: 0 });
      if (onUnreadChange) onUnreadChange(data.stats?.unread ?? 0);
    }
  }

  async function deleteMessage(id) {
    const response = await fetch('/api/messages', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setMessages(data.messages || []);
      setStats(data.stats || { total: 0, unread: 0, read: 0 });
      if (onUnreadChange) onUnreadChange(data.stats?.unread ?? 0);
    }
  }

  const filteredMessages = messages.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'read') return Boolean(item.read);
    return true;
  });

  return (
    <section className="admin-editor-section space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">KOTAK MASUK</p>
          <h3 className="mt-2 text-xl font-extrabold text-[var(--ink)]">Pesan masuk pengunjung</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMessages}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Muat ulang
          </button>
          {stats.unread > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--orange)] px-3 text-xs font-bold text-white transition hover:bg-[var(--orange-deep)]"
            >
              <CheckCheck size={14} />
              Tandai semua dibaca
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-bold tracking-[.06em] text-[var(--muted)]">TOTAL PESAN</p>
          <p className="display-font mt-1 text-3xl font-black text-[var(--ink)]">{stats.total}</p>
        </div>
        <div className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-bold tracking-[.06em] text-[var(--orange)]">BELUM DIBACA</p>
          <p className="display-font mt-1 text-3xl font-black text-[var(--orange)]">{stats.unread}</p>
        </div>
        <div className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-bold tracking-[.06em] text-emerald-600 dark:text-emerald-400">SUDAH DIBACA</p>
          <p className="display-font mt-1 text-3xl font-black text-emerald-600 dark:text-emerald-400">{stats.read}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          ['all', `Semua (${stats.total})`],
          ['unread', `Belum dibaca (${stats.unread})`],
          ['read', `Sudah dibaca (${stats.read})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
              filter === key
                ? 'bg-[var(--navy)] text-white dark:bg-[var(--orange)]'
                : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p> : null}

      {loading && messages.length === 0 ? (
        <p className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-6 text-center text-sm text-[var(--muted)]">
          Memuat pesan...
        </p>
      ) : filteredMessages.length > 0 ? (
        <div className="space-y-3">
          {filteredMessages.map((item) => (
            <article
              key={item.id}
              className={`rounded-md border bg-[var(--surface)] p-4 transition ${
                item.read ? 'border-[var(--line)]' : 'border-[var(--orange)]/60 ring-1 ring-[var(--orange)]/20'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[var(--ink)]">{item.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.read
                          ? 'bg-[var(--paper)] text-[var(--muted)]'
                          : 'bg-[var(--orange)]/15 text-[var(--orange)]'
                      }`}
                    >
                      {item.read ? <MailOpen size={11} /> : <Mail size={11} />}
                      {item.read ? 'Sudah dibaca' : 'Belum dibaca'}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <a href={`mailto:${item.email}`} className="font-semibold text-[var(--orange)] hover:underline">
                      {item.email}
                    </a>
                    <span>•</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleRead(item, !item.read)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--paper)] px-2.5 text-[11px] font-bold text-[var(--ink)] transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
                  >
                    {item.read ? <Mail size={12} /> : <MailOpen size={12} />}
                    {item.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(item.id)}
                    aria-label={`Hapus pesan dari ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] text-[var(--muted)] transition hover:border-red-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line rounded-md border border-[var(--line)] bg-[var(--paper)] p-3 text-sm leading-6 text-[var(--ink)]">
                {item.message}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          Belum ada pesan pada kategori ini.
        </p>
      )}
    </section>
  );
}
