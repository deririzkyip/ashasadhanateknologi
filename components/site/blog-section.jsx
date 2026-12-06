'use client';

import { useState } from 'react';
import { BookOpen, ChevronDown, Images, ZoomIn } from 'lucide-react';
import ImageSliderModal from './image-slider-modal';
import Reveal from './reveal';

function getPostImages(post) {
  if (Array.isArray(post?.images)) return post.images.filter(Boolean);
  if (typeof post?.image === 'string' && post.image) return [post.image];
  return [];
}

export default function BlogSection({ copy, menu }) {
  const posts = Array.isArray(copy.blogPosts) ? copy.blogPosts : [];
  const intro = copy.blogIntro || menu?.body || '';
  const [expandedId, setExpandedId] = useState(null);
  const [gallery, setGallery] = useState(null);

  return (
    <Reveal as="section" id="blog" className="scroll-mt-24 bg-[var(--surface)] text-[var(--ink)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="reveal-item flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
              04 / {copy.blogLabel || 'BLOG & INSIGHT'}
            </p>
            <h1 className="display-font mt-4 max-w-[760px] text-4xl font-black leading-[1.05] tracking-[-.4px] text-[var(--ink)] md:text-[58px]">
              {copy.blogTitle || menu?.title || 'Blog'}
            </h1>
          </div>
          {intro ? <p className="max-w-[390px] text-sm leading-6 text-[var(--muted)]">{intro}</p> : null}
        </div>

        {posts.length > 0 ? (
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {posts.map((post, index) => {
              const isOpen = expandedId === (post.id || index);
              const images = getPostImages(post);
              return (
                <article
                  key={post.id || index}
                  style={{ '--reveal-delay': `${index * 70}ms` }}
                  className="reveal-item testimonial-card flex flex-col justify-between overflow-hidden rounded-md border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
                >
                  <div>
                    {images.length > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setGallery({
                            images,
                            initialIndex: 0,
                            title: post.title,
                            subtitle: [post.category, post.date].filter(Boolean).join(' • '),
                          })
                        }
                        className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--line)] bg-[var(--surface)] text-left"
                        aria-label={`Lihat gambar artikel ${post.title}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={images[0]}
                          alt={post.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/25" />
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                          <Images size={13} className="text-[var(--orange)]" />
                          {images.length > 1 ? `${images.length} Foto` : 'Lihat'}
                        </span>
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white opacity-0 transition duration-300 group-hover:opacity-100">
                          <ZoomIn size={13} />
                          Klik untuk perbesar
                        </span>
                      </button>
                    ) : null}
                    <div className="p-6 pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-bold text-[var(--ink)]">
                          <BookOpen size={12} className="text-[var(--orange)]" />
                          {post.category || 'Artikel'}
                        </span>
                        <span className="text-xs font-semibold text-[var(--muted)]">{post.date}</span>
                      </div>
                      <h2 className="mt-5 text-lg font-extrabold leading-snug text-[var(--ink)]">
                        {post.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-6 text-[var(--muted)]">{post.summary}</p>
                      {isOpen && post.body ? (
                        <p className="mt-4 border-t border-[var(--line)] pt-4 text-sm leading-6 text-[var(--ink)]">
                          {post.body}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between px-6 pb-5">
                    {post.body ? (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : (post.id || index))}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--orange)] transition hover:text-[var(--orange-deep)]"
                      >
                        {isOpen ? 'Tutup artikel' : 'Baca selengkapnya'}
                        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                    ) : (
                      <span />
                    )}
                    {images.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setGallery({
                            images,
                            initialIndex: 0,
                            title: post.title,
                            subtitle: [post.category, post.date].filter(Boolean).join(' • '),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink)] transition hover:text-[var(--orange)]"
                      >
                        <Images size={13} />
                        {images.length} Foto
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-10 rounded-md border border-dashed border-[var(--line)] px-5 py-10 text-center text-sm text-[var(--muted)]">
            Belum ada artikel blog yang diterbitkan.
          </p>
        )}
      </div>

      <ImageSliderModal
        open={Boolean(gallery)}
        images={gallery?.images ?? []}
        initialIndex={gallery?.initialIndex ?? 0}
        title={gallery?.title ?? ''}
        subtitle={gallery?.subtitle ?? ''}
        onClose={() => setGallery(null)}
      />
    </Reveal>
  );
}
