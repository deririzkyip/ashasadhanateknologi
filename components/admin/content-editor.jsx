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
    <div className="flex min-h-0 flex-1 flex-col">
      <nav className="admin-tabs flex flex-wrap gap-1.5 border-b border-[var(--line)] bg-[var(--surface)]/50 px-4 py-2.5 sm:px-7">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            aria-pressed={activeTab === id}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition ${
              activeTab === id
                ? 'bg-[var(--orange)] text-white shadow-sm'
                : 'text-[var(--muted)] hover:bg-[var(--line)]/60 hover:text-[var(--ink)]'
            }`}
          >
            {label}
            {id === 'messages' && unreadCount > 0 ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-extrabold ${
                  activeTab === id ? 'bg-white text-[var(--orange)]' : 'bg-[var(--orange)] text-white'
                }`}
              >
                {unreadCount}
              </span>
            ) : null}
          </button>
        ))}
      </nav>
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-7">{activeSection}</div>
    </div>
  );
}
