'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Login failed.'); return; }
      if (data.role === 'agent')       router.replace('/agent');
      else if (data.role === 'super_admin') router.replace('/admin');
      else                                  router.replace('/');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-bg min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,1)" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,5)" stroke="white" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="text-[17px] font-bold tracking-tight">Susea</div>
            <div className="text-[10px]" style={{ color: 'var(--text-3)' }}>Ocean Freight OS</div>
          </div>
        </div>

        <div className="card p-6">
          <h1 className="text-[20px] font-extrabold mb-1">Sign in</h1>
          <p className="text-[12.5px] mb-5" style={{ color: 'var(--text-2)' }}>
            Susea admin or carrier agent portal
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Email</label>
              <input
                className="input w-full"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Password</label>
              <input
                className="input w-full"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="rounded-lg px-3 py-2 text-[12px]"
                style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full mt-1"
              style={{ padding: '10px', fontSize: 13 }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-[12px] mt-4" style={{ color: 'var(--text-3)' }}>
          New organisation?{' '}
          <Link href="/signup" className="font-semibold" style={{ color: 'var(--blue)' }}>Create account</Link>
        </p>
        <p className="text-center text-[11px] mt-2" style={{ color: 'var(--text-3)' }}>
          Susea · Ocean Freight OS
        </p>
      </div>
    </div>
  );
}
