'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/ui/Logo';
import type { Locale } from '@/lib/i18n';

const ERRORS: Record<number, string> = {
  401: 'Identifiants invalides. Vérifiez votre e‑mail et mot de passe.',
  429: 'Trop de tentatives. Réessayez dans quelques minutes.',
};
const ERROR_OTHER = 'Connexion indisponible pour le moment. Réessayez plus tard.';

interface AdminLoginProps {
  locale: Locale;
}

export function AdminLogin({ locale }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const status = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then((res) => res.status, () => 0);

    if (status === 200) {
      // A full page load, so the server checks the new session.
      window.location.replace(`/${locale}/admin`);
      return;
    }
    setSubmitting(false);
    setError(ERRORS[status] ?? ERROR_OTHER);
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--cream)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'var(--ivory)',
          padding: 'clamp(28px, 6vw, 48px)',
          border: '1px solid var(--hairline)',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Logo size={26} />
          <div style={{ textAlign: 'center' }}>
            <span className="caption" style={{ color: 'var(--accent)' }}>BACKOFFICE</span>
            <h1 className="display italic" style={{ fontSize: 32, fontWeight: 300, marginTop: 6 }}>
              Connexion administrateur
            </h1>
            <p className="small" style={{ marginTop: 10, color: 'var(--warm-gray)' }}>
              Accès réservé à l&apos;équipe A&amp;M Perfume.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="field">
            <label htmlFor="admin-email">E‑mail</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre e‑mail administrateur"
              required
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Mot de passe</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: 'rgba(160,69,69,0.08)',
                borderInlineStart: '3px solid var(--error)',
                padding: '12px 14px',
                color: 'var(--error)',
                fontSize: 13,
                lineHeight: 1.5,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
            style={{ height: 52, marginTop: 4 }}
          >
            {submitting ? 'Connexion…' : 'Se connecter →'}
          </button>
        </form>

        <div style={{ textAlign: 'center' }}>
          <Link href={`/${locale}`} className="caption" style={{ color: 'var(--warm-gray)' }}>
            ← Retour à la boutique
          </Link>
        </div>
      </div>

      <p className="caption" style={{ marginTop: 28, color: 'var(--warm-gray)', textAlign: 'center' }}>
        A&amp;M PERFUME · NOUAKCHOTT · MMXXIV
      </p>
    </main>
  );
}
