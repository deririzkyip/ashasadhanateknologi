'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function ImageSliderModal({ open, images = [], initialIndex = 0, title = '', subtitle = '', onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, open]);

  useEffect(() => {
    if (!open || images.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowLeft') setIndex((prev) => (prev - 1 + images.length) % images.length);
      else if (event.key === 'ArrowRight') setIndex((prev) => (prev + 1) % images.length);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, images.length, onClose]);

  if (!mounted || !open || images.length === 0) return null;

  const safeIndex = Math.max(0, Math.min(index, images.length - 1));
  const hasMultiple = images.length > 1;

  function prevSlide() {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  }

  function nextSlide() {
    setIndex((prev) => (prev + 1) % images.length);
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null || !hasMultiple) return;
    const endX = event.changedTouches?.[0]?.clientX ?? null;
    if (endX === null) return;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) prevSlide();
      else nextSlide();
    }
    touchStartX.current = null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Galeri gambar'}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/88 p-4 text-white backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between gap-4">
        <div className="min-w-0">
          {title ? <h3 className="truncate text-sm font-extrabold sm:text-base">{title}</h3> : null}
          {subtitle ? <p className="mt-0.5 truncate text-xs text-white/70">{subtitle}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {hasMultiple ? (
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/90">
              {safeIndex + 1} / {images.length}
            </span>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div
        className="relative mx-auto my-4 flex min-h-0 w-full max-w-[1100px] flex-1 items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        {hasMultiple ? (
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Gambar sebelumnya"
            className="absolute left-1 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-[var(--orange)] sm:left-3"
          >
            <ChevronLeft size={22} />
          </button>
        ) : null}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[safeIndex]}
          alt={`${title || 'Gambar'} ${safeIndex + 1}`}
          className="max-h-[72vh] max-w-full rounded-md object-contain shadow-2xl select-none"
        />

        {hasMultiple ? (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Gambar berikutnya"
            className="absolute right-1 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-[var(--orange)] sm:right-3"
          >
            <ChevronRight size={22} />
          </button>
        ) : null}
      </div>

      {hasMultiple ? (
        <div className="no-scrollbar mx-auto flex max-w-full items-center gap-2 overflow-x-auto rounded-lg bg-white/10 p-2">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Pilih gambar ${idx + 1}`}
              className={`relative h-12 w-16 shrink-0 overflow-hidden rounded transition ${
                idx === safeIndex ? 'ring-2 ring-[var(--orange)] opacity-100' : 'opacity-55 hover:opacity-90'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <div className="h-2" />
      )}
    </div>,
    document.body
  );
}

