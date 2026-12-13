'use client';

import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Loader2, Mail, Phone } from 'lucide-react';
import Reveal from './reveal';
import { hideAppLoading, showAppLoading } from '../loading-logo';

export default function ContactSection({ copy, text }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    showAppLoading();
    setSending(true);
    setStatus({ type: '', text: '' });
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({ type: 'error', text: data?.error || 'Gagal mengirim pesan.' });
      } else {
        setName('');
        setEmail('');
        setMessage('');
        setStatus({ type: 'success', text: 'Pesan Anda berhasil dikirim! Tim kami akan segera merespons.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Terjadi kesalahan jaringan. Silakan coba lagi.' });
    } finally {
      setSending(false);
      window.setTimeout(hideAppLoading, 350);
    }
  }

  const inputClasses =
    'mt-2 w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/45 outline-none transition focus:border-[#d9e066] focus:ring-2 focus:ring-[#d9e066]/20';

  return (
    <Reveal as="section" id="contact" className="scroll-mt-24 bg-[var(--navy)] text-white">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 lg:grid-cols-[.95fr_1.05fr] md:px-8 md:py-24">
        <div className="reveal-item flex flex-col justify-between gap-10">
          <div>
            <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
              03 / {copy.contactLabel || text.contactLabel}
            </p>
            <h2 className="display-font mt-5 max-w-[620px] text-5xl font-black leading-[.98] tracking-[-.5px] text-white md:text-[64px]">
              {copy.contactTitle}
            </h2>
            <p className="mt-5 max-w-[470px] text-sm leading-7 text-white/75">{copy.contactText}</p>
            <a
              href={`mailto:${copy.email}`}
              className="hero-cta mt-8 inline-flex h-12 items-center gap-3 rounded-md bg-[var(--orange)] px-5 text-sm font-extrabold text-white transition hover:bg-[var(--orange-deep)]"
            >
              {copy.contactCta || text.sayHello}
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="flex flex-col gap-5 border-t border-white/15 pt-7">
            <a href={`mailto:${copy.email}`} className="contact-link group flex items-center gap-4 text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-[var(--orange)] transition group-hover:scale-110 group-hover:bg-white/15">
                <Mail size={18} />
              </span>
              <span>
                <span className="block text-[10px] font-bold tracking-[.12em] text-white/60">
                  {copy.emailLabel || text.emailLabel}
                </span>
                <span className="mt-1 block text-base font-bold text-white group-hover:text-[var(--orange)]">
                  {copy.email}
                </span>
              </span>
              <ArrowUpRight className="ml-auto text-white/50" size={17} />
            </a>
            <a href={`tel:${(copy.phone || '').replace(/\s/g, '')}`} className="contact-link group flex items-center gap-4 text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-[var(--orange)] transition group-hover:scale-110 group-hover:bg-white/15">
                <Phone size={18} />
              </span>
              <span>
                <span className="block text-[10px] font-bold tracking-[.12em] text-white/60">
                  {copy.phoneLabel || text.phoneLabel}
                </span>
                <span className="mt-1 block text-base font-bold text-white group-hover:text-[var(--orange)]">
                  {copy.phone}
                </span>
              </span>
              <ArrowUpRight className="ml-auto text-white/50" size={17} />
            </a>
          </div>
        </div>

        <div
          className="reveal-item rounded-xl border border-white/15 bg-white/[0.03] p-6 sm:p-8"
          style={{ '--reveal-delay': '120ms' }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block text-xs font-bold tracking-[0.02em] text-white/85">
              Nama Lengkap *
              <input
                type="text"
                required
                placeholder="Deri Rizky"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClasses}
              />
            </label>

            <label className="block text-xs font-bold tracking-[0.02em] text-white/85">
              Alamat Email *
              <input
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClasses}
              />
            </label>

            <label className="block text-xs font-bold tracking-[0.02em] text-white/85">
              Pesan *
              <textarea
                rows={5}
                required
                placeholder="Tuliskan pesan atau ide kolaborasi Anda di sini..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className={inputClasses}
              />
            </label>

            {status.text ? (
              <p
                role="status"
                className={`flex items-center gap-2 rounded-md px-3.5 py-2.5 text-xs font-semibold ${
                  status.type === 'success'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-red-500/15 text-red-300'
                }`}
              >
                {status.type === 'success' ? <CheckCircle2 size={15} className="shrink-0" /> : null}
                {status.text}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={sending}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#d9e066] text-xs font-black tracking-[0.06em] text-[#102c55] transition hover:bg-[#e5ec79] disabled:opacity-60"
            >
              {sending ? <Loader2 size={15} className="animate-spin" /> : null}
              {sending ? 'MENGIRIM...' : 'KIRIM PESAN'}
            </button>
          </form>
        </div>
      </div>
    </Reveal>
  );
}
