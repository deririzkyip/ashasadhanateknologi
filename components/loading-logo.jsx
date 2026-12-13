'use client';

import { useEffect, useState } from 'react';

export function showAppLoading() {
  window.dispatchEvent(new CustomEvent('ast-loading', { detail: { visible: true } }));
}

export function hideAppLoading() {
  window.dispatchEvent(new CustomEvent('ast-loading', { detail: { visible: false } }));
}

export default function LoadingLogo() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hideInitial = window.setTimeout(() => setVisible(false), 900);
    const handleLoading = (event) => setVisible(Boolean(event.detail?.visible));
    window.addEventListener('ast-loading', handleLoading);
    return () => {
      window.clearTimeout(hideInitial);
      window.removeEventListener('ast-loading', handleLoading);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="ast-loading-overlay" role="status" aria-label="Memuat website">
      <div className="ast-loading-mark">
        <span className="ast-loading-ring" />
        <img src="/AST.png" alt="AST" className="ast-loading-logo" />
      </div>
      <p>MEMUAT SISTEM</p>
    </div>
  );
}
