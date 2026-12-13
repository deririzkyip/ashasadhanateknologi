'use client';

import { useState } from 'react';
import AboutEditor from './about-editor';
import BlogEditor from './blog-editor';
import ContactEditor from './contact-editor';
import HeaderLogoEditor from './header-logo-editor';
import HomeEditor from './home-editor';
import MenuEditor from './menu-editor';
import MessagesEditor from './messages-editor';
import PortfolioEditor from './portfolio-editor';
import ServicesEditor from './services-editor';

const tabs = [
  ['messages', 'Pesan'],
  ['header', 'Header & Logo'],
  ['menus', 'Menu'],
  ['home', 'Beranda'],
  ['about', 'Tentang kami'],
  ['services', 'Layanan'],
  ['portfolio', 'Portofolio'],
  ['blog', 'Blog'],
  ['contact', 'Kontak'],
];

export default function ContentEditor({
  content,
  onChange,
  onUpdateMenu,
  onAddMenu,
  onRemoveMenu,
  onUpdateService,
  onAddService,
  onRemoveService,
  onUpdatePortfolio,
  onAddPortfolio,
  onRemovePortfolio,
  onAddPortfolioImages,
  onRemovePortfolioImage,
  onReorderPortfolioImage,
  onUpdateBlog,
  onAddBlog,
  onRemoveBlog,
  onAddBlogImages,
  onRemoveBlogImage,
  onReorderBlogImage,
}) {
  const [activeTab, setActiveTab] = useState('messages');
  const [unreadCount, setUnreadCount] = useState(0);
  const activeSection = {
    messages: <MessagesEditor onUnreadChange={setUnreadCount} />,
    header: <HeaderLogoEditor content={content} onChange={onChange} />,
    menus: <MenuEditor menus={content.menus} onUpdate={onUpdateMenu} onAdd={onAddMenu} onRemove={onRemoveMenu} onSelectTab={setActiveTab} />,
    home: <HomeEditor content={content} onChange={onChange} />,
    about: <AboutEditor content={content} onChange={onChange} />,
    services: <ServicesEditor content={content} onChange={onChange} onUpdateService={onUpdateService} onAddService={onAddService} onRemoveService={onRemoveService} />,
    portfolio: (
      <PortfolioEditor
        content={content}
        onChange={onChange}
        onUpdateItem={onUpdatePortfolio}
        onAddItem={onAddPortfolio}
        onRemoveItem={onRemovePortfolio}
        onAddImages={onAddPortfolioImages}
        onRemoveImage={onRemovePortfolioImage}
        onReorderImage={onReorderPortfolioImage}
      />
    ),
    blog: (
      <BlogEditor
        content={content}
        onChange={onChange}
        onUpdatePost={onUpdateBlog}
        onAddPost={onAddBlog}
        onRemovePost={onRemoveBlog}
        onAddImages={onAddBlogImages}
        onRemoveImage={onRemoveBlogImage}
        onReorderImage={onReorderBlogImage}
      />
    ),
    contact: <ContactEditor content={content} onChange={onChange} />,
  }[activeTab];

  return (
    <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
      <aside className="admin-tabs w-full shrink-0 border-b border-[var(--line)] bg-[var(--surface)]/90 p-2 sm:w-[188px] sm:border-b-0 sm:border-r sm:bg-[var(--surface)]/60 sm:p-3">
        <p className="mb-2 hidden px-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)] sm:block">
          Kelola situs
        </p>
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto sm:block sm:space-y-1">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-pressed={activeTab === id}
              className={`flex h-9 shrink-0 items-center justify-between gap-2 rounded-md px-3 text-left text-xs font-bold transition sm:h-auto sm:w-full sm:py-2.5 ${
                activeTab === id
                  ? 'bg-[var(--navy)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:bg-[var(--line)]/60 hover:text-[var(--ink)]'
              }`}
            >
              <span>{label}</span>
              {id === 'messages' && unreadCount > 0 ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-extrabold ${
                    activeTab === id ? 'bg-white text-[var(--navy)]' : 'bg-[var(--orange)] text-white'
                  }`}
                >
                  {unreadCount}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
      </aside>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-5">{activeSection}</div>
    </div>
  );
}
