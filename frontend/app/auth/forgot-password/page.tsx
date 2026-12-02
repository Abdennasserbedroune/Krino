'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/ui/theme-toggle';

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, padding: 1, borderRadius: 32, background: 'var(--card-shell-gradient)' }}>
      <div style={{ borderRadius: 31, background: 'var(--card-inner-bg)', padding: '40px 36px 36px', boxShadow: 'var(--shadow-card)' }}>
        {children}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (resetError) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--background)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative', overflowX: 'hidden' }}>
      <div aria-hidden className="bg-grid" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: 16, right: 20, zIndex: 20 }}><ThemeToggle variant="icon" /></div>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        .fp-input { height: 44px; width: 100%; padding: 0 14px; border-radius: 12px; border: 1.5px solid var(--input-border); background: var(--input-bg); font-size: 14px; font-family: inherit; color: var(--input-text); outline: none; transition: border-color 150ms ease; }
        .fp-input::placeholder { color: var(--input-placeholder); }
        .fp-input:focus { border-color: var(--input-focus-border); }
        .fp-btn { height: 48px; width: 100%; border-radius: 9999px; background: var(--nav-active-bg); color: var(--nav-active-text); font-size: 15px; font-weight: 500; border: none; cursor: pointer; transition: opacity 150ms, transform 150ms; font-family: inherit; }
        .fp-btn:hover:not(:disabled) { transform: translateY(-1px); }
        .fp-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1, marginBottom: 40 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <Image src="/logo.png" alt="Krino" width={40} height={40} priority style={{ objectFit: 'contain' }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Krino</span>
        </Link>
      </div>

      <Card>
        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <h2 style={{ margin: '0 0 10px', fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Check your inbox</h2>
            <p style={{ margin: '0 0 28px', fontSize: 14, color: 'var(--text-body)', lineHeight: 1.7 }}>
              We sent a password reset link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.
              It expires in 10 minutes.
            </p>
            <Link href="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '11px 24px', borderRadius: 9999, background: 'var(--nav-active-bg)', color: 'var(--nav-active-text)', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>
              Back to Sign in
            </Link>
          </div>
        ) : (
          <>
            <Link href="/auth/login"
              className="text-[var(--text-body)] hover:text-[var(--text-primary)]"
              style={{ marginBottom: 28, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, textDecoration: 'none' }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Back to Sign in
            </Link>
            <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Forgot your password?</h1>
            <p style={{ margin: '0 0 28px', fontSize: 14, color: 'var(--text-body)', lineHeight: 1.6 }}>
              Enter your email and we&apos;ll send you a link to reset your password.
            </p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="fp-email" style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>Email address</label>
                <input id="fp-email" type="email" required placeholder="you@example.com"
                  value={email} onChange={e => setEmail(e.target.value)}
                  className="fp-input" autoComplete="email" />
              </div>
              {error && (
                <div role="alert" style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.25)', fontSize: 13, color: '#ef4444' }}>
                  {error}
                </div>
              )}
              <button type="submit" disabled={loading} className="fp-btn">
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          </>
        )}
      </Card>

      <p style={{ position: 'relative', zIndex: 1, marginTop: 28, fontSize: 12, color: 'var(--text-faint)', textAlign: 'center' }}>
        Remembered it? <Link href="/auth/login" style={{ color: 'var(--text-body)', textDecoration: 'none' }}>Sign in</Link>
      </p>
    </div>
  );
}
