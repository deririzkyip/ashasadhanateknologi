'use client';

import { useEffect, useState } from 'react';
import AdminPanel from '../components/admin/admin-panel';
import { deleteServerImages } from '../components/admin/image-gallery-field';
import AboutSection from '../components/site/about-section';
import BlogSection from '../components/site/blog-section';
import ContactSection from '../components/site/contact-section';
import SiteFooter from '../components/site/footer';
import HomePortfolioSection from '../components/site/home-portfolio-section';
import HomeSection from '../components/site/home-section';
import PortfolioSection from '../components/site/portfolio-section';
import ServicesSection from '../components/site/services-section';
import SiteHeader from '../components/site/header';
import { DEFAULT_CONTENT, STORAGE_CONTENT, UI } from '../lib/site-content';
import { hideAppLoading, showAppLoading } from '../components/loading-logo';

export default function HomePage() {
  const [theme, setTheme] = useState('light');
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeMenu, setActiveMenu] = useState('home');
  const [activeService, setActiveService] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [ready, setReady] = useState(false);
  const text = UI.id;
  const copy = content.id ?? DEFAULT_CONTENT.id;
  const navItems = copy.menus ?? DEFAULT_CONTENT.id.menus;
  const selectedMenu = navItems.find((item) => item.id === activeMenu) ?? navItems[0];

  useEffect(() => {
    if (selectedMenu && selectedMenu.id !== activeMenu) setActiveMenu(selectedMenu.id);
  }, [activeMenu, selectedMenu]);

  function normalizeIndonesianContent(raw) {
    const savedIndonesian = raw?.id ?? raw ?? {};
    const savedMenus = savedIndonesian.menus ?? DEFAULT_CONTENT.id.menus;
    const missingNewMenus = savedIndonesian.schemaVersion >= 2
      ? []
      : DEFAULT_CONTENT.id.menus.filter(
          (menu) => ['portfolio', 'blog'].includes(menu.id) && !savedMenus.some((savedMenu) => savedMenu.id === menu.id)
        );
    const contactPosition = savedMenus.findIndex((menu) => menu.id === 'contact');
    const migratedMenus = [...savedMenus];
    migratedMenus.splice(contactPosition < 0 ? migratedMenus.length : contactPosition, 0, ...missingNewMenus);
    const savedServices = savedIndonesian.services ?? DEFAULT_CONTENT.id.services;
    const migratedServices = savedIndonesian.schemaVersion >= 2
      ? savedServices
      : savedServices.filter((service) => !['portofolio', 'blog'].includes(service.title.trim().toLowerCase()));
    return {
      ...DEFAULT_CONTENT.id,
      ...savedIndonesian,
      schemaVersion: 3,
      menus: migratedMenus,
      services: migratedServices,
      portfolioItems: savedIndonesian.portfolioItems ?? DEFAULT_CONTENT.id.portfolioItems,
      blogPosts: savedIndonesian.blogPosts ?? DEFAULT_CONTENT.id.blogPosts,
      aboutStats: savedIndonesian.aboutStats ?? DEFAULT_CONTENT.id.aboutStats,
      homePillars: savedIndonesian.homePillars ?? DEFAULT_CONTENT.id.homePillars,
    };
  }

  useEffect(() => {
    try {
      const storedContent = localStorage.getItem(STORAGE_CONTENT);
      if (storedContent) {
        const stored = JSON.parse(storedContent);
        setContent({ id: normalizeIndonesianContent(stored) });
      }
      setTheme(localStorage.getItem('asht-theme') || 'light');
    } catch {
      // Keep defaults if browser storage is unavailable or malformed.
    }
    fetch('/api/content', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.content) {
          const normalized = { id: normalizeIndonesianContent(data.content) };
          setContent(normalized);
          try {
            localStorage.setItem(STORAGE_CONTENT, JSON.stringify(normalized));
          } catch {
            // Ignore storage quota errors.
          }
        }
      })
      .catch(() => {});
    if (window.location.pathname === '/admin') {
      setAdminOpen(true);
      fetch('/api/auth', { cache: 'no-store' })
        .then((response) => response.json())
        .then((data) => setAuthenticated(Boolean(data?.authenticated)))
        .catch(() => setAuthenticated(false));
      window.history.replaceState(null, '', '/admin');
    }
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = 'id';
    document.title = copy?.brandName || 'ASHA SADHANA TEKNOLOGI';
    if (ready) localStorage.setItem('asht-theme', theme);
  }, [theme, ready, copy?.brandName]);

  function updateField(key, value) {
    if (key === 'homeVisualImage') {
      persistContentUpdate((current) => ({ ...current, id: { ...current.id, [key]: value } }));
      return;
    }
    setContent((current) => ({ ...current, id: { ...current.id, [key]: value } }));
  }

  function updateService(index, key, value) {
    setContent((current) => {
      const services = current.id.services.map((service, serviceIndex) =>
        serviceIndex === index ? { ...service, [key]: value } : service
      );
      return { ...current, id: { ...current.id, services } };
    });
  }

  function addService() {
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        services: [...current.id.services, { title: 'Layanan baru', description: 'Deskripsi layanan baru.', icon: 'code' }],
      },
    }));
  }

  function removeService(index) {
    setContent((current) => ({
      ...current,
      id: { ...current.id, services: current.id.services.filter((_, serviceIndex) => serviceIndex !== index) },
    }));
  }

  function syncContentToServer(nextPayload) {
    fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: nextPayload.id }),
    }).catch(() => {});
  }

  function persistContentUpdate(updater) {
    setContent((current) => {
      const next = updater(current);
      try {
        localStorage.setItem(STORAGE_CONTENT, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors.
      }
      syncContentToServer(next);
      return next;
    });
  }

  function updateItemImages(collectionKey, id, transformImages) {
    persistContentUpdate((current) => ({
      ...current,
      id: {
        ...current.id,
        [collectionKey]: (current.id[collectionKey] ?? []).map((entry) => {
          if (entry.id !== id) return entry;
          const existing = Array.isArray(entry.images) ? entry.images : [];
          return { ...entry, images: transformImages(existing) };
        }),
      },
    }));
  }

  function updatePortfolio(id, key, value) {
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        portfolioItems: (current.id.portfolioItems ?? []).map((item) =>
          item.id === id ? { ...item, [key]: value } : item
        ),
      },
    }));
  }

  function addPortfolio() {
    const id = `port-${Date.now()}`;
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        portfolioItems: [
          ...(current.id.portfolioItems ?? []),
          { id, title: 'Proyek baru', category: 'Website Custom', client: 'Nama klien', year: '2026', description: 'Ringkasan hasil proyek.', images: [] },
        ],
      },
    }));
  }

  function removePortfolio(id) {
    const target = (copy.portfolioItems ?? []).find((item) => item.id === id);
    if (target?.images?.length) {
      deleteServerImages(target.images).catch(() => {});
    }
    persistContentUpdate((current) => ({
      ...current,
      id: {
        ...current.id,
        portfolioItems: (current.id.portfolioItems ?? []).filter((item) => item.id !== id),
      },
    }));
  }

  function addPortfolioImages(id, urls) {
    updateItemImages('portfolioItems', id, (imgs) => [...imgs, ...urls]);
  }

  function removePortfolioImage(id, imgIndex) {
    updateItemImages('portfolioItems', id, (imgs) => imgs.filter((_, idx) => idx !== imgIndex));
  }

  function reorderPortfolioImage(id, fromIdx, toIdx) {
    updateItemImages('portfolioItems', id, (imgs) => {
      const next = [...imgs];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function updateBlog(id, key, value) {
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        blogPosts: (current.id.blogPosts ?? []).map((post) =>
          post.id === id ? { ...post, [key]: value } : post
        ),
      },
    }));
  }

  function addBlog() {
    const id = `blog-${Date.now()}`;
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        blogPosts: [
          ...(current.id.blogPosts ?? []),
          { id, title: 'Artikel baru', category: 'Insight', date: '2026', summary: 'Ringkasan singkat artikel.', body: 'Isi lengkap artikel blog.', images: [] },
        ],
      },
    }));
  }

  function removeBlog(id) {
    const target = (copy.blogPosts ?? []).find((post) => post.id === id);
    if (target?.images?.length) {
      deleteServerImages(target.images).catch(() => {});
    }
    persistContentUpdate((current) => ({
      ...current,
      id: {
        ...current.id,
        blogPosts: (current.id.blogPosts ?? []).filter((post) => post.id !== id),
      },
    }));
  }

  function addBlogImages(id, urls) {
    updateItemImages('blogPosts', id, (imgs) => [...imgs, ...urls]);
  }

  function removeBlogImage(id, imgIndex) {
    updateItemImages('blogPosts', id, (imgs) => imgs.filter((_, idx) => idx !== imgIndex));
  }

  function reorderBlogImage(id, fromIdx, toIdx) {
    updateItemImages('blogPosts', id, (imgs) => {
      const next = [...imgs];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function updateMenu(index, key, value) {
    setContent((current) => ({
      ...current,
      id: {
        ...current.id,
        menus: current.id.menus.map((menu, menuIndex) => (menuIndex === index ? { ...menu, [key]: value } : menu)),
      },
    }));
  }

  function addMenu(title) {
    const id = `page-${Date.now()}`;
    setContent((current) => ({
      ...current,
      id: { ...current.id, menus: [...current.id.menus, { id, title, eyebrow: 'ASHT / DIGITAL STUDIO', body: '' }] },
    }));
    setActiveMenu(id);
  }

  function removeMenu(id) {
    setContent((current) => ({
      ...current,
      id: { ...current.id, menus: current.id.menus.filter((menu) => menu.id !== id) },
    }));
    if (activeMenu === id) setActiveMenu('home');
  }

  function selectMenu(id) {
    setActiveMenu(id);
    setActiveService(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectService(title) {
    setActiveMenu('services');
    setActiveService(title || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveContent() {
    showAppLoading();
    setSaveError('');
    try {
      localStorage.setItem(STORAGE_CONTENT, JSON.stringify(content));
    } catch {
      // Ignore storage quota errors.
    }
    try {
      const response = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.error || 'Gagal menyimpan perubahan.');
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2400);
    } catch (error) {
      setSaveError(error?.message || 'Gagal menyimpan perubahan.');
    } finally {
      window.setTimeout(hideAppLoading, 350);
    }
  }

  async function signIn(event) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.error || 'Gagal masuk ke panel admin.');
      setAuthenticated(true);
      setPassword('');
    } catch (error) {
      setLoginError(error?.message || 'Gagal terhubung ke server autentikasi.');
    } finally {
      setLoginLoading(false);
    }
  }

  async function signOut() {
    setSaveError('');
    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      if (!response.ok) throw new Error('Sesi admin belum dapat ditutup.');
      setAuthenticated(false);
      setPassword('');
    } catch (error) {
      setSaveError(error?.message || 'Gagal keluar dari panel admin.');
    }
  }


  return (
    <main className="flex min-h-[100svh] flex-col overflow-x-clip">
      <SiteHeader
        text={text}
        copy={copy}
        theme={theme}
        setTheme={setTheme}
        onOpenAdmin={() => setAdminOpen(true)}
        navItems={navItems}
        services={copy.services}
        activeMenu={selectedMenu?.id}
        onSelectMenu={selectMenu}
        onSelectService={selectService}
      />
      <div key={selectedMenu?.id} className="menu-stage flex-1">
        {selectedMenu?.id === 'home' && (
          <>
            <HomeSection copy={copy} text={text} onSelectMenu={selectMenu} />
            <HomePortfolioSection copy={copy} onSelectMenu={selectMenu} />
          </>
        )}
        {selectedMenu?.id === 'about' && <AboutSection copy={copy} text={text} />}
        {selectedMenu?.id === 'services' && (
          <ServicesSection copy={copy} text={text} onSelectMenu={selectMenu} onSelectService={selectService} activeService={activeService} />
        )}
        {selectedMenu?.id === 'portfolio' && (
          <PortfolioSection copy={copy} menu={selectedMenu} onSelectMenu={selectMenu} />
        )}
        {selectedMenu?.id === 'blog' && <BlogSection copy={copy} menu={selectedMenu} />}
        {selectedMenu?.id === 'contact' && <ContactSection copy={copy} text={text} />}
        {selectedMenu && !['home', 'about', 'services', 'portfolio', 'blog', 'contact'].includes(selectedMenu.id) && (
          <section className="custom-page page-grid flex min-h-[calc(100vh-160px)] items-center text-[var(--ink)]">
            <div className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
              <p className="text-[11px] font-extrabold tracking-[.16em] text-[var(--orange)]">
                {selectedMenu.eyebrow || 'ASHT / DIGITAL STUDIO'}
              </p>
              <h1 className="display-font mt-5 max-w-[850px] text-5xl font-black leading-[1.02] text-[var(--ink)] md:text-[72px]">
                {selectedMenu.title}
              </h1>
              <p className="mt-6 max-w-[720px] whitespace-pre-line text-base leading-8 text-[var(--muted)]">
                {selectedMenu.body || copy.heroText}
              </p>
            </div>
          </section>
        )}
      </div>
      <SiteFooter
        copy={copy}
        onHome={() => selectMenu('home')}
        onOpenContact={() => selectMenu('contact')}
      />
      <AdminPanel
        open={adminOpen}
        authenticated={authenticated}
        text={text}
        loginError={loginError}
        loginLoading={loginLoading}
        username={username}
        setUsername={setUsername}
        password={password}
        setPassword={setPassword}
        onSignIn={signIn}
        onSignOut={signOut}
        onClose={() => setAdminOpen(false)}
        content={copy}
        updateField={updateField}
        updateService={updateService}
        addService={addService}
        removeService={removeService}
        updatePortfolio={updatePortfolio}
        addPortfolio={addPortfolio}
        removePortfolio={removePortfolio}
        addPortfolioImages={addPortfolioImages}
        removePortfolioImage={removePortfolioImage}
        reorderPortfolioImage={reorderPortfolioImage}
        updateBlog={updateBlog}
        addBlog={addBlog}
        removeBlog={removeBlog}
        addBlogImages={addBlogImages}
        removeBlogImage={removeBlogImage}
        reorderBlogImage={reorderBlogImage}
        updateMenu={updateMenu}
        addMenu={addMenu}
        removeMenu={removeMenu}
        saveContent={saveContent}
        saved={saved}
        saveError={saveError}
      />
    </main>
  );
}
