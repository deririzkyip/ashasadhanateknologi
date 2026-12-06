import { MessageSquareQuote, Star } from 'lucide-react';

export default function TestimonialsSection({ testimonials = [], copy }) {
  return (
    <section className="testimonials-section tech-sweep relative overflow-hidden border-t border-[var(--line)]">
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">
              {copy?.testimonialsLabel || 'KEPERCAYAAN PELANGGAN'}
            </p>
            <h2 className="display-font mt-3 max-w-[720px] text-3xl font-black leading-tight text-[var(--ink)] md:text-5xl">
              {copy?.testimonialsTitle || 'Cerita di balik setiap proyek.'}
            </h2>
          </div>
          <p className="max-w-[360px] text-xs leading-5 text-[var(--muted)]">
            {copy?.testimonialsNote || 'Rating dan ulasan di bawah adalah contoh. Admin dapat menggantinya dengan data pelanggan yang telah memberi izin.'}
          </p>
        </div>
        {testimonials.length > 0 ? (
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {testimonials.map((item) => (
              <article key={item.id} className="testimonial-card rounded-md border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1" aria-label={`Rating ${item.rating} dari 5`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={14}
                        fill={index < item.rating ? 'currentColor' : 'none'}
                        className={index < item.rating ? 'text-[var(--orange)]' : 'text-[var(--line)]'}
                      />
                    ))}
                  </span>
                  <span className="text-xs font-extrabold text-[var(--ink)]">{item.rating}.0 / 5</span>
                </div>
                <p className="mt-4 flex min-h-12 items-start gap-2 text-sm leading-6 text-[var(--muted)]">
                  <MessageSquareQuote size={16} className="mt-1 shrink-0 text-[var(--orange)]" />
                  {item.quote}
                </p>
                <div className="mt-5 border-t border-[var(--line)] pt-4">
                  <p className="text-sm font-extrabold text-[var(--ink)]">{item.name}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{item.business}</p>
                  <span className="mt-3 inline-flex rounded-sm border border-[var(--line)] bg-[var(--paper)] px-2 py-1 text-[10px] font-bold text-[var(--ink)]">
                    {item.service}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-md border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            Belum ada ulasan yang ditampilkan.
          </p>
        )}
      </div>
    </section>
  );
}
