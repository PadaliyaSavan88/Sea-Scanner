'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function SetPasswordForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const token        = searchParams.get('token') || '';

  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState(false);
  const [loading,   setLoading]   = useState(false);

  useEffect(() => {
    if (!token) setError('Invalid invite link — no token found.');
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 8)  { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const res  = await fetch('/api/auth/set-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to set password.'); return; }
      setSuccess(true);
      setTimeout(() => router.replace('/login'), 2500);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-bg min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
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
          {success ? (
            <div className="text-center py-4">
              <div className="text-[32px] mb-2">✅</div>
              <h2 className="text-[16px] font-bold mb-1">Password set!</h2>
              <p className="text-[12.5px]" style={{ color: 'var(--text-2)' }}>Redirecting to sign in…</p>
            </div>
          ) : (
            <>
              <h1 className="text-[20px] font-extrabold mb-1">Set your password</h1>
              <p className="text-[12.5px] mb-5" style={{ color: 'var(--text-2)' }}>
                Choose a password to activate your Susea agent account.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div>
                  <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>New password</label>
                  <input className="input w-full" type="password" placeholder="At least 8 characters"
                    value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <div>
                  <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Confirm password</label>
                  <input className="input w-full" type="password" placeholder="Repeat password"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                </div>

                {error && (
                  <div className="rounded-lg px-3 py-2 text-[12px]"
                    style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading || !token} className="btn btn-primary w-full mt-1"
                  style={{ padding: '10px', fontSize: 13 }}>
                  {loading ? 'Saving…' : 'Set Password & Activate Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SetPasswordPage() {
  return (
    <Suspense>
      <SetPasswordForm />
    </Suspense>
  );
}
