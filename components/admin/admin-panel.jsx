import { LockKeyhole, X } from 'lucide-react';
import ContentEditor from './content-editor';
import LoginForm from './login-form';

export default function AdminPanel({
  open,
  authenticated,
  text,
  loginError,
  loginLoading,
  username,
  setUsername,
  password,
  setPassword,
  onSignIn,
  onSignOut,
  onClose,
  content,
  updateField,
  updateService,
  addService,
  removeService,
  updatePortfolio,
  addPortfolio,
  removePortfolio,
  addPortfolioImages,
  removePortfolioImage,
  reorderPortfolioImage,
  updateBlog,
  addBlog,
  removeBlog,
  addBlogImages,
  removeBlogImage,
  reorderBlogImage,
  updateMenu,
  addMenu,
  removeMenu,
  saveContent,
  saved,
}) {
  if (!open) return null;

  return (
    <div
      className="admin-overlay fixed inset-0 z-50 flex items-stretch justify-end bg-black/55 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
        className="admin-panel flex h-full w-full max-w-[780px] flex-col overflow-hidden border-l border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--navy)] text-white">
              <LockKeyhole size={18} />
            </span>
            <div>
              <h2 id="admin-title" className="text-sm font-extrabold text-[var(--ink)]">
                {text.adminTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                {content?.brandName || 'ASHA SADHANA TEKNOLOGI'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--line)] hover:text-[var(--ink)]"
            aria-label="Tutup admin"
          >
            <X size={19} />
          </button>
        </div>
        {!authenticated ? (
          <LoginForm
            text={text}
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            onSubmit={onSignIn}
            error={loginError}
            loading={loginLoading}
          />
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3 sm:px-7">
              <p className="text-sm font-bold text-[var(--ink)]">{text.editCopy}</p>
              <button onClick={onSignOut} className="text-xs font-bold text-[var(--muted)] hover:text-[var(--orange)]">
                {text.logout}
              </button>
            </div>
            <ContentEditor
              content={content}
              onChange={updateField}
              onUpdateMenu={updateMenu}
              onAddMenu={addMenu}
              onRemoveMenu={removeMenu}
              onUpdateService={updateService}
              onAddService={addService}
              onRemoveService={removeService}
              onUpdatePortfolio={updatePortfolio}
              onAddPortfolio={addPortfolio}
              onRemovePortfolio={removePortfolio}
              onAddPortfolioImages={addPortfolioImages}
              onRemovePortfolioImage={removePortfolioImage}
              onReorderPortfolioImage={reorderPortfolioImage}
              onUpdateBlog={updateBlog}
              onAddBlog={addBlog}
              onRemoveBlog={removeBlog}
              onAddBlogImages={addBlogImages}
              onRemoveBlogImage={removeBlogImage}
              onReorderBlogImage={reorderBlogImage}
            />
            <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 sm:px-7">
              <button onClick={onClose} className="text-sm font-bold text-[var(--muted)] hover:text-[var(--ink)]">
                {text.cancel}
              </button>
              <button
                onClick={saveContent}
                className="h-10 rounded-md bg-[var(--orange)] px-4 text-sm font-bold text-white transition hover:bg-[var(--orange-deep)]"
              >
                {saved ? text.saved : text.save}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
