'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Images, ZoomIn } from 'lucide-react';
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
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [gallery, setGallery] = useState(null);
  const selectedPost = posts.find(
    (post, index) => String(post.id || index) === selectedPostId
  );
  const selectedImages = selectedPost ? getPostImages(selectedPost) : [];

  function openGallery(post, images, initialIndex = 0) {
    setGallery({
      images,
      initialIndex,
      title: post.title,
      subtitle: [post.category, post.date].filter(Boolean).join(' • '),
    });
  }

  return (
    <Reveal as="section" id="blog" className="scroll-mt-24 bg-[var(--surface)] text-[var(--ink)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        {selectedPost ? (
          <article className="mx-auto max-w-[900px]">
            <button
              type="button"
              onClick={() => setSelectedPostId(null)}
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[var(--orange)]"
            >
              <ArrowLeft size={16} /> Kembali ke semua artikel
            </button>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5">
                <BookOpen size={13} className="text-[var(--orange)]" />
                {selectedPost.category || 'Artikel'}
              </span>
              {selectedPost.date ? <span className="text-[var(--muted)]">{selectedPost.date}</span> : null}
            </div>
            <h1 className="display-font mt-5 text-4xl font-black leading-[1.05] md:text-6xl">
              {selectedPost.title}
            </h1>
            {selectedImages.length > 0 ? (
              <button
                type="button"
                onClick={() => openGallery(selectedPost, selectedImages)}
                className="group relative mt-8 block aspect-[16/8] w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--paper)] text-left"
                aria-label={`Lihat gambar artikel ${selectedPost.title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedImages[0]}
                  alt={selectedPost.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                  <Images size={14} className="text-[var(--orange)]" />
                  {selectedImages.length > 1 ? `${selectedImages.length} Foto` : 'Lihat gambar'}
                </span>
                <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-md bg-black/65 px-3 py-1.5 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">
                  <ZoomIn size={14} /> Perbesar gambar
                </span>
              </button>
            ) : null}
            <p className="mt-7 border-l-2 border-[var(--orange)] pl-5 text-lg font-semibold leading-8 text-[var(--ink)]">
              {selectedPost.summary}
            </p>
            {selectedPost.body ? (
              <div className="mt-6 whitespace-pre-line text-base leading-8 text-[var(--muted)]">
                {selectedPost.body}
              </div>
            ) : null}
            {selectedImages.length > 1 ? (
              <button
                type="button"
                onClick={() => openGallery(selectedPost, selectedImages)}
                className="mt-8 inline-flex items-center gap-2 rounded-md border border-[var(--line)] px-4 py-2.5 text-sm font-bold transition hover:border-[var(--orange)] hover:text-[var(--orange)]"
              >
                <Images size={16} /> Lihat semua {selectedImages.length} foto
              </button>
            ) : null}
          </article>
        ) : (
          <>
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
                  const images = getPostImages(post);
                  const postId = String(post.id || index);
                  return (
                    <article
                      key={postId}
                      style={{ '--reveal-delay': `${index * 70}ms` }}
                      className="reveal-item testimonial-card flex flex-col justify-between overflow-hidden rounded-md border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]"
                    >
                      <div>
                        {images.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => openGallery(post, images)}
                            className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--line)] bg-[var(--surface)] text-left"
                            aria-label={`Lihat gambar artikel ${post.title}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={images[0]}
                              alt={post.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                              <Images size={13} className="text-[var(--orange)]" />
                              {images.length > 1 ? `${images.length} Foto` : 'Lihat'}
                            </span>
                          </button>
                        ) : null}
                        <div className="p-6 pb-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-bold">
                              <BookOpen size={12} className="text-[var(--orange)]" />
                              {post.category || 'Artikel'}
                            </span>
                            <span className="text-xs font-semibold text-[var(--muted)]">{post.date}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPostId(postId)}
                            className="mt-5 text-left text-lg font-extrabold leading-snug transition hover:text-[var(--orange)]"
                          >
                            {post.title}
                          </button>
                          <p className="mt-2.5 text-sm leading-6 text-[var(--muted)]">{post.summary}</p>
                        </div>
                      </div>
                      <div className="mt-6 flex items-center justify-between px-6 pb-5">
                        <button
                          type="button"
                          onClick={() => setSelectedPostId(postId)}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--orange)] transition hover:text-[var(--orange-deep)]"
                        >
                          Baca selengkapnya <ArrowUpRight size={14} />
                        </button>
                        {images.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => openGallery(post, images)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink)] transition hover:text-[var(--orange)]"
                          >
                            <Images size={13} /> {images.length} Foto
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
          </>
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
