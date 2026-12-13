import { ArrowLeft, ArrowRight, ArrowUpRight, Blocks, Code2, Globe2, LayoutDashboard, PanelsTopLeft, PenTool, ShoppingBag } from 'lucide-react';
import Reveal from './reveal';

const ICONS = { blocks: Blocks, globe: Globe2, panels: PanelsTopLeft, shop: ShoppingBag, code: Code2, pen: PenTool, layout: LayoutDashboard };

export default function ServicesSection({ copy, text, onSelectMenu, onSelectService, activeService }) {
  const selectedService = (copy.services || []).find((service) => service.title === activeService);

  function openContact(event) {
    event.preventDefault();
    onSelectMenu('contact');
  }

  if (selectedService) {
    const Icon = ICONS[selectedService.icon] || Code2;
    return (
      <Reveal as="section" id="services" className="scroll-mt-24 page-grid min-h-[calc(100vh-160px)] text-[var(--ink)]">
        <div className="mx-auto max-w-[1080px] px-5 py-16 md:px-8 md:py-24">
          <button
            type="button"
            onClick={() => onSelectService(null)}
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[var(--orange)]"
          >
            <ArrowLeft size={16} /> Semua layanan
          </button>
          <article className="mt-10 grid gap-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)] md:grid-cols-[.8fr_1.2fr] md:gap-16 md:p-12">
            <div className="page-grid flex min-h-[230px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)]">
              <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[var(--orange)]/10 text-[var(--orange)]">
                <Icon size={42} strokeWidth={1.6} />
              </span>
            </div>
            <div className="self-center">
              <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
                {copy.serviceLabel || text.serviceLabel} / DETAIL LAYANAN
              </p>
              <h1 className="display-font mt-4 text-4xl font-black leading-tight md:text-5xl">
                {selectedService.title}
              </h1>
              <p className="mt-5 whitespace-pre-line text-base leading-7 text-[var(--muted)]">
                {selectedService.details || selectedService.body || selectedService.description}
              </p>
              <button
                type="button"
                onClick={() => onSelectMenu('contact')}
                className="mt-8 inline-flex h-12 items-center gap-3 rounded-md bg-[var(--orange)] px-5 text-sm font-extrabold text-white transition hover:bg-[var(--orange-deep)]"
              >
                Diskusikan layanan ini <ArrowRight size={17} />
              </button>
            </div>
          </article>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal as="section" id="services" className="scroll-mt-24 page-grid text-[var(--ink)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="reveal-item flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
              02 / {copy.serviceLabel || text.serviceLabel}
            </p>
            <h2 className="display-font mt-4 max-w-[720px] text-4xl font-black leading-[1.05] tracking-[-.4px] text-[var(--ink)] md:text-[58px]">
              {copy.serviceTitle}
            </h2>
          </div>
          <p className="max-w-[370px] text-sm leading-6 text-[var(--muted)]">{copy.serviceIntro}</p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-[var(--line)] bg-[var(--line)]">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3">
            {copy.services.map((service, index) => {
              const Icon = ICONS[service.icon] || Code2;
              return (
                <button
                  key={`${service.title}-${index}`}
                  type="button"
                  onClick={() => onSelectService(service.title)}
                  style={{ '--reveal-delay': `${index * 65}ms` }}
                  className="service-card reveal-item group relative min-h-[230px] bg-[var(--surface)] p-6 text-left text-[var(--ink)] transition duration-300 hover:z-10 hover:bg-[var(--navy)] hover:text-white active:bg-[var(--navy)] active:text-white"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-[var(--orange)]/10 text-[var(--orange)] transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 group-hover:bg-white/10">
                      <Icon size={20} />
                    </span>
                    <span className="text-[11px] font-bold text-[var(--muted)] transition group-hover:text-white/70 group-active:text-white/70">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-7 text-lg font-extrabold tracking-[0] text-[var(--ink)] transition group-hover:text-white group-active:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2 max-w-[330px] text-sm leading-6 text-[var(--muted)] transition group-hover:text-white/80 group-active:text-white/80">
                    {service.description}
                  </p>
                  <ArrowUpRight
                    size={17}
                    className="absolute bottom-6 right-6 translate-y-1 text-[var(--orange)] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"
                  />
                </button>
              );
            })}
            <a
              href="#contact"
              onClick={openContact}
              className="service-prompt group flex min-h-[230px] flex-col justify-between bg-[var(--orange)] p-6 text-white transition duration-300 hover:bg-[var(--orange-deep)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-white/15 transition group-hover:rotate-6 group-hover:scale-110">
                <ArrowUpRight size={20} />
              </span>
              <span>
                <span className="block text-[11px] font-extrabold tracking-[.12em] text-white/80">
                  {copy.serviceCtaLabel || '08 / LET’S TALK'}
                </span>
                <span className="display-font mt-2 block text-3xl font-black text-white">
                  {copy.serviceCtaTitle || 'Punya ide lain?'}
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
