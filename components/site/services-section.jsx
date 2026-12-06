import { ArrowUpRight, Blocks, Code2, Globe2, LayoutDashboard, PanelsTopLeft, PenTool, ShoppingBag } from 'lucide-react';
import Reveal from './reveal';

const ICONS = { blocks: Blocks, globe: Globe2, panels: PanelsTopLeft, shop: ShoppingBag, code: Code2, pen: PenTool, layout: LayoutDashboard };

export default function ServicesSection({ copy, text, onSelectMenu, activeService }) {
  function openContact(event) {
    event.preventDefault();
    onSelectMenu('contact');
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
              const isSelected = activeService === service.title;
              return (
                <a
                  key={`${service.title}-${index}`}
                  href="#contact"
                  onClick={openContact}
                  aria-current={isSelected ? 'true' : undefined}
                  style={{ '--reveal-delay': `${index * 65}ms` }}
                  className={`service-card reveal-item group relative min-h-[230px] bg-[var(--surface)] p-6 text-[var(--ink)] transition duration-300 hover:z-10 hover:bg-[var(--navy)] hover:text-white active:bg-[var(--navy)] active:text-white ${
                    isSelected ? 'service-card-selected' : ''
                  }`}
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
                </a>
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
