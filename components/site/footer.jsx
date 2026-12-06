'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, X } from 'lucide-react';
import Brand from './brand';

function renderLineWithLinks(line, onOpenContact) {
  if (line.includes('deririzkyip@gmail.com')) {
    const parts = line.split('deririzkyip@gmail.com');
    return (
      <>
        {parts[0]}
        <a href="mailto:deririzkyip@gmail.com" className="font-bold text-[var(--orange)] underline underline-offset-2">
          deririzkyip@gmail.com
        </a>
        {parts.slice(1).join('deririzkyip@gmail.com')}
      </>
    );
  }
  if (line.includes('langsung ke menu Kontak') && onOpenContact) {
    const parts = line.split('langsung ke menu Kontak');
    return (
      <>
        {parts[0]}
        <button
          type="button"
          onClick={onOpenContact}
          className="font-bold text-[var(--orange)] underline underline-offset-2 hover:text-[var(--orange-deep)]"
        >
          langsung ke menu Kontak
        </button>
        {parts.slice(1).join('langsung ke menu Kontak')}
      </>
    );
  }
  return line;
}

export default function SiteFooter({ copy, onHome, onOpenContact }) {
  const [policyOpen, setPolicyOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!policyOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(event) {
      if (event.key === 'Escape') setPolicyOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [policyOpen]);

  const policyLabel = copy?.privacyPolicyLabel || 'Kebijakan Privasi';
  const updatedAt = copy?.privacyPolicyUpdatedAt || '30/Oktober/2026';
  const policyBody = copy?.privacyPolicyBody || '';
  const copyright = copy?.footerCopyright || 'ASHA SADHANA TEKNOLOGI. Hak cipta dilindungi.';

  function handleOpenContactFromModal() {
    setPolicyOpen(false);
    if (onOpenContact) onOpenContact();
  }

  return (
    <footer className="site-footer relative overflow-hidden border-t border-white/15 bg-[var(--navy)]">
      <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col gap-4 px-5 py-6 text-xs text-white/80 sm:flex-row sm:items-center sm:justify-between md:px-8">
        <Brand
          compact
          dark
          logoSrc={copy?.logoSrc}
          brandName={copy?.brandName}
          brandTagline={copy?.brandTagline}
          showBrandText={copy?.showBrandText ?? true}
          onClick={(event) => {
            event.preventDefault();
            onHome();
          }}
        />
        <button
          type="button"
          onClick={() => setPolicyOpen(true)}
          className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-white/90 underline decoration-white/30 underline-offset-4 transition hover:text-[var(--orange)] hover:decoration-[var(--orange)] sm:self-auto"
        >
          <ShieldCheck size={14} className="text-[var(--orange)]" />
          {policyLabel}
        </button>
        <span>© {new Date().getFullYear()} {copyright}</span>
      </div>

      {mounted && policyOpen
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="privacy-policy-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
              onClick={(event) => {
                if (event.target === event.currentTarget) setPolicyOpen(false);
              }}
            >
              <div className="flex max-h-[86vh] w-full max-w-[720px] flex-col overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[var(--navy)] px-5 py-4 text-white sm:px-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={18} className="text-[var(--orange)]" />
                      <h2 id="privacy-policy-title" className="text-base font-extrabold sm:text-lg">
                        {policyLabel}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs font-medium text-white/75">
                      Terakhir diperbarui: {updatedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPolicyOpen(false)}
                    aria-label="Tutup kebijakan privasi"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition hover:bg-white/20"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-5 text-sm leading-7 text-[var(--ink)] sm:px-6">
                  {policyBody.split('\n').map((line, index) => {
                    const trimmed = line.trim();
                    if (!trimmed) return <div key={index} className="h-1" />;
                    const isHeading = /^\d+\.\s+/.test(trimmed);
                    if (isHeading) {
                      return (
                        <h3 key={index} className="pt-2 text-base font-extrabold text-[var(--ink)]">
                          {trimmed}
                        </h3>
                      );
                    }
                    return (
                      <p key={index} className="text-[var(--muted)]">
                        {renderLineWithLinks(trimmed, handleOpenContactFromModal)}
                      </p>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--paper)] px-5 py-3.5 sm:px-6">
                  <span className="text-xs text-[var(--muted)]">Terakhir diperbarui: {updatedAt}</span>
                  <button
                    type="button"
                    onClick={() => setPolicyOpen(false)}
                    className="h-9 rounded-md bg-[var(--orange)] px-4 text-xs font-extrabold text-white transition hover:bg-[var(--orange-deep)]"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </footer>
  );
}
