'use client';

import { useState } from 'react';
import { ArrowRight, Blocks, ChevronDown, Code2, Globe2, LockKeyhole, Menu, Moon, PanelsTopLeft, ShoppingBag, Sun, Tag, X } from 'lucide-react';
import Brand from './brand';

const SERVICE_ICONS = { blocks: Blocks, globe: Globe2, panels: PanelsTopLeft, shop: ShoppingBag, code: Code2 };
const SERVICE_ICON_STYLES = ['bg-emerald-100 text-emerald-600', 'bg-violet-100 text-violet-600', 'bg-sky-100 text-sky-600', 'bg-purple-100 text-purple-600'];

export default function SiteHeader({ text, copy, theme, setTheme, onOpenAdmin, navItems, services, activeMenu, onSelectMenu, onSelectService }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tickerDismissed, setTickerDismissed] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const showTicker = (copy?.headerBarVisible ?? true) && !tickerDismissed;
  const headerBadge = copy?.headerBadge ?? 'ASHT DIGITAL STUDIO';
  const headerPromo = copy?.headerPromo ?? 'Solusi teknologi untuk bisnis yang terus berkembang';
  const customTicker = (copy?.headerTickerCustom || '').trim();
  const portfolioTickerItems = Array.isArray(copy?.portfolioItems) ? copy.portfolioItems : [];

  function openAdmin() {
    setMobileMenuOpen(false);
    onOpenAdmin();
  }

  function chooseService(service) {
    onSelectMenu('services');
    onSelectService(service.title);
    setServicesOpen(false);
    setMobileMenuOpen(false);
  }

  function renderServiceItems() {
    return services.map((service, index) => {
      const Icon = SERVICE_ICONS[service.icon] || Code2;
      return (
        <button
          key={`${service.title}-${index}`}
          type="button"
          role="menuitem"
          onClick={() => chooseService(service)}
          className="service-dropdown-item group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[var(--ink)] transition hover:bg-[var(--paper)] active:bg-[var(--paper)]"
        >
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${SERVICE_ICON_STYLES[index % SERVICE_ICON_STYLES.length]} transition group-hover:scale-105`}>
            <Icon size={18} />
          </span>
          <span className="min-w-0 text-sm font-semibold text-[var(--ink)]">{service.title}</span>
        </button>
      );
    });
  }

  return (
    <header className="site-header sticky top-0 z-30">
      {showTicker && (
        <div className="ticker-bar">
          <div className="mx-auto flex h-11 max-w-[1240px] items-center gap-4 px-4 sm:px-6 md:px-8">
            <div className="promo-message flex shrink-0 items-center gap-2.5 border-r border-white/15 pr-4 text-[11px] font-extrabold sm:text-xs">
              <Tag size={15} className="shrink-0 text-[var(--orange)]" />
              <span>
                {headerBadge}
                {headerPromo ? (
                  <>
                    <span className="promo-divider">/</span> {headerPromo}
                  </>
                ) : null}
              </span>
            </div>
            <div className="order-feed flex min-w-0 flex-1 items-center gap-3">
              <ShoppingBag size={15} className="shrink-0 text-cyan-400" />
              <div className="ticker-window min-w-0 flex-1" aria-label="Aktivitas pesanan pelanggan">
                <div className="ticker-track">
                  {customTicker ? (
                    [0, 1].map((idx) => (
                      <span className="ticker-item" key={`custom-${idx}`}>
                        {customTicker}
                        <span className="ticker-dot">●</span>
                      </span>
                    ))
                  ) : portfolioTickerItems.length > 0 ? (
                    [...portfolioTickerItems, ...portfolioTickerItems].map((item, index) => (
                      <span className="ticker-item" key={`${item.id}-${index}`}>
                        <strong>{item.category || 'Portofolio'}</strong> — <strong>{item.title}</strong>
                        <span className="ticker-dot">●</span>
                      </span>
                    ))
                  ) : (
                    <span className="ticker-item">
                      Layanan digital untuk bisnis yang ingin melangkah lebih jauh <span className="ticker-dot">●</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTickerDismissed(true)}
              aria-label="Tutup info header"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-white/75 transition hover:bg-white/10 hover:text-white active:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
      <div className="site-nav-bar border-b border-white/10">
        <div className="mx-auto flex min-h-[76px] max-w-[1240px] items-center justify-between gap-5 px-5 md:px-8">
          <Brand
            dark
            logoSrc={copy?.logoSrc}
            brandName={copy?.brandName}
            brandTagline={copy?.brandTagline}
            showBrandText={copy?.showBrandText ?? true}
            onClick={(event) => {
              event.preventDefault();
              onSelectMenu('home');
            }}
          />
          <nav className="hidden items-center gap-6 xl:flex" aria-label="Navigasi utama">
            {navItems.map((item, index) =>
              item.id === 'services' ? (
                <div
                  key={item.id}
                  className="service-nav-wrap relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMenu('services');
                      setServicesOpen(true);
                    }}
                    aria-expanded={servicesOpen}
                    aria-haspopup="menu"
                    style={{ '--nav-index': index }}
                    className={`nav-link relative flex items-center gap-1.5 whitespace-nowrap py-7 text-[13px] font-semibold transition hover:text-white active:text-white focus-visible:text-white ${
                      activeMenu === item.id || servicesOpen ? 'text-white active-nav-link' : 'text-white/75'
                    }`}
                  >
                    {item.title}
                    <ChevronDown size={15} className={`transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {servicesOpen && (
                    <div
                      className="services-dropdown absolute left-1/2 top-full z-50 w-[370px] -translate-x-1/2 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2.5 text-[var(--ink)] shadow-2xl"
                      role="menu"
                    >
                      <div className="max-h-[min(68vh,520px)] overflow-y-auto">{renderServiceItems()}</div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectMenu('services');
                          setServicesOpen(false);
                        }}
                        className="mt-2 flex w-full items-center justify-between border-t border-[var(--line)] px-3 pt-3 text-sm font-extrabold text-[var(--orange)] transition hover:text-[var(--orange-deep)]"
                      >
                        Lihat Semua Layanan
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMenu(item.id)}
                  aria-current={activeMenu === item.id ? 'page' : undefined}
                  style={{ '--nav-index': index }}
                  className={`nav-link relative whitespace-nowrap py-7 text-[13px] font-semibold transition hover:text-white active:text-white focus-visible:text-white ${
                    activeMenu === item.id ? 'text-white active-nav-link' : 'text-white/75'
                  }`}
                >
                  {item.title}
                </button>
              )
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white/85 transition hover:border-white/30 hover:bg-white/10 hover:text-white active:text-white"
              aria-label={theme === 'light' ? text.themeDark : text.themeLight}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <button
              onClick={openAdmin}
              className="hidden h-10 items-center gap-2 rounded-md bg-violet-600 px-4 text-xs font-extrabold text-white transition hover:bg-violet-500 active:bg-violet-700 sm:flex"
            >
              <LockKeyhole size={14} />
              Masuk Admin
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white transition hover:bg-white/10 active:text-white xl:hidden"
              aria-label="Buka navigasi"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="mobile-menu border-t border-white/10 px-5 py-3 xl:hidden">
            <nav className="grid gap-1">
              {navItems.map((item) =>
                item.id === 'services' ? (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setServicesOpen(!servicesOpen)}
                      aria-expanded={servicesOpen}
                      className={`flex w-full items-center justify-between rounded px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-white/10 hover:text-white active:text-white ${
                        activeMenu === item.id ? 'bg-white/10 text-white' : 'text-white/80'
                      }`}
                    >
                      {item.title}
                      <ChevronDown size={16} className={`transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {servicesOpen && (
                      <div className="mobile-service-list ml-3 border-l border-white/10 pl-2">
                        {services.map((service, index) => {
                          const Icon = SERVICE_ICONS[service.icon] || Code2;
                          return (
                            <button
                              key={`${service.title}-${index}`}
                              type="button"
                              onClick={() => chooseService(service)}
                              className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/10 hover:text-white active:text-white"
                            >
                              <Icon size={16} className="text-cyan-300" />
                              {service.title}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMenu('services');
                            setServicesOpen(false);
                            setMobileMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded px-3 py-2.5 text-sm font-bold text-[var(--orange)] hover:text-white"
                        >
                          Lihat Semua Layanan
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectMenu(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded px-3 py-2.5 text-left text-sm font-semibold transition hover:bg-white/10 hover:text-white active:text-white ${
                      activeMenu === item.id ? 'bg-white/10 text-white' : 'text-white/80'
                    }`}
                  >
                    {item.title}
                  </button>
                )
              )}
              <button
                onClick={openAdmin}
                className="flex items-center gap-2 rounded px-3 py-2.5 text-left text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
              >
                <LockKeyhole size={15} />
                Masuk Admin
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
