import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';

export default function HomeSection({ copy, text, onSelectMenu }) {
  const titleWords = (copy.heroTitle || '').trim().split(/\s+/).filter(Boolean);
  const pillars = Array.isArray(copy.homePillars) && copy.homePillars.length > 0
    ? copy.homePillars
    : ['STRATEGY', 'DESIGN', 'TECHNOLOGY', 'GROWTH'];
  const visualHeadlineLines = (copy.homeVisualHeadline || 'GOOD THINGS GROW.').split(' ');

  return (
    <section id="home" className="page-grid relative tech-sweep">
      <div className="mx-auto grid min-h-[620px] max-w-[1240px] items-center gap-12 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:px-8 md:py-24">
        <div className="relative z-10">
          <div className="reveal inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] text-[var(--ink)]">
            <span className="h-2 w-2 rounded-full bg-[var(--orange)]" />
            {copy.homeBadge || 'ASHT DIGITAL STUDIO'}
          </div>
          <h1 className="display-font reveal reveal-delay-1 mt-6 max-w-[690px] text-[clamp(48px,7vw,82px)] font-black leading-[.99] tracking-[-1.2px] text-[var(--ink)]">
            {titleWords.length > 2 ? (
              <>
                {titleWords.slice(0, -2).join(' ')}{' '}
                <span className="text-[var(--orange)]">{titleWords.slice(-2).join(' ')}</span>
              </>
            ) : (
              copy.heroTitle
            )}
          </h1>
          <p className="reveal reveal-delay-2 mt-6 max-w-[530px] text-base leading-7 text-[var(--muted)] md:text-[17px]">
            {copy.heroText}
          </p>
          <div className="reveal reveal-delay-3 mt-8 flex flex-wrap items-center gap-5">
            <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                onSelectMenu('contact');
              }}
              className="hero-cta inline-flex h-12 items-center gap-3 rounded-md bg-[var(--orange)] px-5 text-sm font-extrabold text-white shadow-lg shadow-orange-900/10 transition hover:-translate-y-0.5 hover:bg-[var(--orange-deep)]"
            >
              {copy.heroCta}
              <ArrowRight size={17} />
            </a>
            <button
              type="button"
              onClick={() => onSelectMenu('services')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ink)] transition hover:text-[var(--orange)] active:text-[var(--orange)]"
            >
              {copy.homeSecondaryCta || text.services}
              <ArrowDown size={15} />
            </button>
          </div>
          <div className="reveal reveal-delay-3 mt-12 flex items-center gap-5 border-t border-[var(--line)] pt-5">
            <div className="flex -space-x-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--paper)] bg-[var(--navy)] text-[10px] font-bold text-white">
                AS
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--paper)] bg-[var(--orange)] text-[10px] font-bold text-white">
                +
              </span>
            </div>
            <p className="text-xs leading-5 text-[var(--muted)]">
              <strong className="text-[var(--ink)]">{copy.homeNoteTitle || 'Design with purpose.'}</strong>
              <br />
              {copy.homeNoteSubtitle || 'Build for what comes next.'}
            </p>
          </div>
        </div>
        <div className="hero-visual reveal reveal-delay-2 relative mx-auto w-full max-w-[540px]">
          <div className="absolute -right-4 -top-5 z-10 flex h-[74px] w-[74px] rotate-6 items-center justify-center rounded-2xl bg-[var(--orange)] text-white shadow-xl shadow-orange-950/20">
            <span className="display-font text-3xl font-black">
              A<span className="text-[#102c55]">S</span>
            </span>
          </div>
          <div className="relative overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow)] transition-transform duration-500 hover:-translate-y-1">
            <div className="flex h-9 items-center gap-1.5 border-b border-[var(--line)] px-2">
              <span className="h-2 w-2 rounded-full bg-[#ee781b]" />
              <span className="h-2 w-2 rounded-full bg-[#f2c14e]" />
              <span className="h-2 w-2 rounded-full bg-[#5cb98a]" />
              <div className="ml-4 h-5 w-1/2 rounded bg-[var(--paper)]" />
            </div>
            <div className="page-grid relative min-h-[320px] overflow-hidden rounded-b md:min-h-[380px]">
              {copy.homeVisualImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={copy.homeVisualImage}
                    alt={copy.homeVisualHeadline || copy.heroTitle || 'Visual Beranda'}
                    className="h-[320px] w-full object-cover md:h-[380px]"
                  />
                </>
              ) : (
                <div className="p-5 md:p-7">
                  <div className="orbit-ring absolute right-0 top-0 h-48 w-48 translate-x-1/3 -translate-y-1/3 rounded-full border-[34px] border-[var(--orange)]/15" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="display-font text-sm font-black tracking-[.08em] text-[var(--ink)]">
                      {copy.homeVisualBrand || 'NUSA/CO'}
                    </span>
                    <span className="h-7 w-16 rounded-full bg-[var(--ink)]" />
                  </div>
                  <div className="relative z-10 mt-10 grid grid-cols-[1fr_.7fr] items-center gap-3">
                    <div>
                      <div className="h-2 w-14 rounded bg-[var(--orange)]" />
                      <p className="display-font mt-4 text-4xl font-black leading-[.98] text-[var(--ink)] md:text-[50px]">
                        {visualHeadlineLines.slice(0, -1).map((word, idx) => (
                          <span key={idx} className="block">
                            {word}
                          </span>
                        ))}
                        <span className="block text-[var(--orange)]">
                          {visualHeadlineLines[visualHeadlineLines.length - 1]}
                        </span>
                      </p>
                      <div className="mt-5 h-2 w-32 rounded bg-[var(--line)]" />
                      <div className="mt-2 h-2 w-24 rounded bg-[var(--line)]" />
                      <div className="mt-5 h-8 w-24 rounded bg-[var(--navy)]" />
                    </div>
                    <div className="portrait-art relative flex aspect-[.78] items-center justify-center overflow-hidden rounded-t-full bg-[var(--orange)]/15">
                      <div className="absolute bottom-[-8%] h-[78%] w-[65%] rounded-t-full bg-[var(--orange)]" />
                      <div className="absolute bottom-[25%] right-[8%] h-20 w-20 rounded-full bg-[#f2b68a]" />
                      <div className="absolute bottom-[-8%] right-[-5%] h-[55%] w-[57%] rounded-t-full bg-[var(--navy)]" />
                    </div>
                  </div>
                </div>
              )}
              <div className="absolute bottom-4 right-5 z-10 flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[10px] font-bold text-[var(--ink)]">
                <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-500" />
                {copy.homeVisualStatus || 'Online, selalu'}
              </div>
            </div>
          </div>
          <div className="float-tag absolute -bottom-5 -left-5 hidden rounded-md bg-[var(--navy)] px-4 py-3 text-white shadow-lg sm:block">
            <p className="text-[9px] font-bold tracking-[0] text-white/70">
              {copy.homeVisualTagLabel || 'BUILT FOR GROWTH'}
            </p>
            <p className="mt-1 text-sm font-extrabold">
              {copy.homeVisualTagTitle || 'Digital, by design.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectMenu('about')}
            aria-label={text.about}
            className="absolute -bottom-7 right-7 hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-md transition hover:-translate-y-1 hover:text-[var(--orange)] md:flex"
          >
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1240px] items-center justify-between border-t border-[var(--line)] px-5 py-4 text-[10px] font-bold tracking-[.1em] text-[var(--muted)] md:px-8">
        {pillars.map((pillar, index) => (
          <span key={`${pillar}-${index}`} className="contents">
            {index > 0 && <span className="mx-4 h-px flex-1 bg-[var(--line)]" />}
            <span>{pillar}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
