'use client';

import { useState } from 'react';
import { ArrowRight, FolderKanban, Images, ZoomIn } from 'lucide-react';
import ImageSliderModal from './image-slider-modal';

function getItemImages(item) {
  if (Array.isArray(item?.images)) return item.images.filter(Boolean);
  if (typeof item?.image === 'string' && item.image) return [item.image];
  return [];
}

function buildMarqueeList(items) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const minPerHalf = 4;
  const repeats = Math.max(1, Math.ceil(minPerHalf / items.length));
  const half = [];
  for (let r = 0; r < repeats; r++) {
    for (const item of items) {
      half.push(item);
    }
  }
  return [...half, ...half];
}

export default function HomePortfolioSection({ copy, onSelectMenu }) {
  const items = Array.isArray(copy?.portfolioItems) ? copy.portfolioItems : [];
  const marqueeItems = buildMarqueeList(items);
  const [gallery, setGallery] = useState(null);
  const durationSeconds = Math.max(26, (marqueeItems.length / 2) * 8);

  return (
    <section className="testimonials-section tech-sweep relative overflow-hidden border-t border-[var(--line)]">
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 pt-16 md:px-8 md:pt-20">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-extrabold tracking-[.15em] text-[var(--orange)]">
              {copy?.portfolioLabel || 'PORTOFOLIO PILIHAN'}
            </p>
            <h2 className="display-font mt-3 max-w-[720px] text-3xl font-black leading-tight text-[var(--ink)] md:text-5xl">
              {copy?.portfolioTitle || 'Karya digital yang memberi dampak nyata.'}
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            {copy?.portfolioIntro ? (
              <p className="max-w-[380px] text-xs leading-5 text-[var(--muted)] md:text-right">
                {copy.portfolioIntro}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => onSelectMenu('portfolio')}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--orange)] transition hover:text-[var(--orange-deep)]"
            >
              Lihat semua portofolio
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {marqueeItems.length > 0 ? (
        <div className="portfolio-marquee-window relative z-10 mt-9 pb-16 md:pb-20">
          <div
            className="portfolio-marquee-track px-4"
            style={{ '--marquee-duration': `${durationSeconds}s` }}
          >
            {marqueeItems.map((item, idx) => {
              const images = getItemImages(item);
              const openAt = (initialIndex = 0) =>
                setGallery({
                  images,
                  initialIndex,
                  title: item.title,
                  subtitle: [item.category, item.client, item.year].filter(Boolean).join(' • '),
                });

              return (
                <article
                  key={`${item.id || 'port'}-${idx}`}
                  className="testimonial-card flex w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] sm:w-[345px] md:w-[370px]"
                >
                  <div>
                    {images.length > 0 ? (
                      <div>
                        <button
                          type="button"
                          onClick={() => openAt(0)}
                          className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--line)] bg-[var(--paper)] text-left"
                          aria-label={`Lihat galeri ${item.title}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <span className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/25" />
                          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                            <Images size={12} className="text-[var(--orange)]" />
                            {images.length > 1 ? `${images.length} Foto` : 'Lihat'}
                          </span>
                          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-black/65 px-2 py-1 text-[10px] font-bold text-white opacity-0 transition duration-300 group-hover:opacity-100">
                            <ZoomIn size={12} />
                            Klik untuk slide foto
                          </span>
                        </button>
                        {images.length > 1 ? (
                          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-[var(--line)] bg-[var(--paper)] p-2">
                            {images.map((src, imgIdx) => (
                              <button
                                key={`${src}-${imgIdx}`}
                                type="button"
                                onClick={() => openAt(imgIdx)}
                                aria-label={`Buka foto ${imgIdx + 1} dari ${item.title}`}
                                className="h-11 w-16 shrink-0 overflow-hidden rounded border border-[var(--line)] transition hover:border-[var(--orange)]"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={src} alt={`${item.title} ${imgIdx + 1}`} className="h-full w-full object-cover" />
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="p-5 pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--line)] bg-[var(--paper)] px-2 py-1 text-[10px] font-bold text-[var(--ink)]">
                          <FolderKanban size={11} className="text-[var(--orange)]" />
                          {item.category || 'Proyek'}
                        </span>
                        <span className="text-xs font-bold text-[var(--muted)]">{item.year}</span>
                      </div>
                      <h3 className="mt-4 text-base font-extrabold leading-snug text-[var(--ink)]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] px-5 py-3.5">
                    <span className="text-xs font-semibold text-[var(--muted)]">{item.client}</span>
                    {images.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => openAt(0)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--orange)] transition hover:text-[var(--orange-deep)]"
                      >
                        <Images size={13} />
                        Slide ({images.length})
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 pb-16 pt-8 md:px-8 md:pb-20">
          <p className="rounded-md border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            Belum ada portofolio yang ditambahkan.
          </p>
        </div>
      )}

      <ImageSliderModal
        open={Boolean(gallery)}
        images={gallery?.images ?? []}
        initialIndex={gallery?.initialIndex ?? 0}
        title={gallery?.title ?? ''}
        subtitle={gallery?.subtitle ?? ''}
        onClose={() => setGallery(null)}
      />
    </section>
  );
}

