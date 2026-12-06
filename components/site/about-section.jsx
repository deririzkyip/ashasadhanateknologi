import Reveal from './reveal';

export default function AboutSection({ copy, text }) {
  const stats = Array.isArray(copy.aboutStats) && copy.aboutStats.length > 0
    ? copy.aboutStats
    : [
        { value: '01', label: 'Strategy first' },
        { value: '∞', label: 'Built to evolve' },
        { value: '100%', label: 'Made for you' },
      ];

  return (
    <Reveal as="section" id="about" className="scroll-mt-24 bg-[var(--surface)] text-[var(--ink)]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 md:grid-cols-[.65fr_1.35fr] md:px-8 md:py-28">
        <div className="reveal-item">
          <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
            01 / {copy.aboutLabel || text.aboutLabel}
          </p>
          <div className="mt-5 h-1 w-12 bg-[var(--orange)]" />
        </div>
        <div className="reveal-item max-w-[780px]" style={{ '--reveal-delay': '100ms' }}>
          <h2 className="display-font text-4xl font-black leading-[1.05] tracking-[-.4px] text-[var(--ink)] md:text-[58px]">
            {copy.aboutTitle}
          </h2>
          <p className="mt-6 max-w-[700px] text-base leading-8 text-[var(--muted)]">
            {copy.aboutText}
          </p>
          <div className="mt-9 grid grid-cols-2 gap-5 border-t border-[var(--line)] pt-6 sm:grid-cols-3">
            {stats.map((stat, index) => (
              <div key={index} className={index === stats.length - 1 && stats.length % 2 === 1 ? 'col-span-2 sm:col-span-1' : ''}>
                <p className="display-font text-3xl font-black text-[var(--orange)]">{stat.value}</p>
                <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
