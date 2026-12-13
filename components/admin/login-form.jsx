'use client';

import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react';

export default function LoginForm({ username, setUsername, password, setPassword, onSubmit, error, loading = false }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto p-5">
      <form
        onSubmit={onSubmit}
        className="admin-login-card w-full max-w-[390px] rounded-md border border-[var(--line)] bg-[var(--surface)] p-6 text-[var(--ink)] shadow-[var(--shadow)]"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--orange)]/10 text-[var(--orange)]">
          <LockKeyhole size={21} />
        </div>
        <h3 className="mt-5 text-2xl font-extrabold text-[var(--ink)]">Masuk ke panel admin</h3>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Gunakan username dan kata sandi admin yang terdaftar.
        </p>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-[var(--ink)]">
            Username
            <input
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 text-base text-[var(--ink)] outline-none transition focus:border-[var(--orange)] focus:ring-2 focus:ring-[var(--orange)]/15 sm:text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-[var(--ink)]">
            Kata sandi
            <div className="relative mt-2">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-[var(--paper)] py-2.5 pl-3 pr-10 text-base text-[var(--ink)] outline-none transition focus:border-[var(--orange)] focus:ring-2 focus:ring-[var(--orange)]/15 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[var(--muted)] transition hover:text-[var(--ink)]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
        </div>
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--navy)] text-sm font-bold text-white transition hover:bg-[var(--navy-soft)] disabled:opacity-60 dark:bg-[var(--orange)] dark:hover:bg-[var(--orange-deep)]"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          {loading ? 'Memverifikasi...' : 'Masuk'}
          {!loading ? <ArrowRight size={16} /> : null}
        </button>
      </form>
    </div>
  );
}
