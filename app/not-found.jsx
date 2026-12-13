import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-grid" aria-hidden="true" />
      <div className="not-found-glow not-found-glow-left" aria-hidden="true" />
      <div className="not-found-glow not-found-glow-right" aria-hidden="true" />

      <section className="not-found-card" aria-labelledby="not-found-title">
        <Link className="not-found-brand" href="/" aria-label="ASHA SADHANA TEKNOLOGI — beranda">
          <Image src="/AST.png" alt="" width={42} height={42} priority />
          <span>
            <strong>ASHA SADHANA</strong>
            <small>TEKNOLOGI</small>
          </span>
        </Link>

        <div className="not-found-art" aria-hidden="true">
          <span className="not-found-orbit not-found-orbit-one" />
          <span className="not-found-orbit not-found-orbit-two" />
          <span className="not-found-orbit-dot" />
          <Compass className="not-found-compass" strokeWidth={1.1} />
          <span className="not-found-code">404</span>
        </div>

        <div className="not-found-copy">
          <span className="not-found-eyebrow"><i /> HALAMAN TIDAK DITEMUKAN</span>
          <h1 id="not-found-title">Sepertinya Anda<br />tersesat di <em>ruang digital.</em></h1>
          <p>Halaman yang dicari mungkin sudah dipindahkan, alamatnya berubah, atau tidak tersedia.</p>
        </div>

        <div className="not-found-actions">
          <Link className="not-found-home-button" href="/">
            <ArrowLeft size={17} />
            Kembali ke beranda
          </Link>
          <Link className="not-found-text-link" href="/#contact">
            Butuh bantuan? <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="not-found-footer">
          <span>ASHT DIGITAL STUDIO</span>
          <span className="not-found-footer-line" />
          <span>BUILDING HOPE, ACHIEVING GOALS</span>
        </div>
      </section>
    </main>
  );
}
