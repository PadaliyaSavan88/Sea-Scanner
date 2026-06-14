'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const BrandMark = () => (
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
);

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    companyName: '',
    firstName:   '',
    lastName:    '',
    email:       '',
    password:    '',
  });
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res  = await fetch('/api/auth/signup', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Signup failed.'); return; }
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="page-bg min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <BrandMark />
          <div className="card p-6 text-center">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'color-mix(in oklab, var(--green) 15%, transparent)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="text-[18px] font-bold mb-2">Check your email</h2>
            <p className="text-[13px] mb-5" style={{ color: 'var(--text-2)' }}>
              We sent a verification link to <strong>{form.email}</strong>. Click it to activate your account.
            </p>
            <Link href="/login" className="btn btn-primary w-full" style={{ padding: '10px', fontSize: 13, display: 'block', textAlign: 'center' }}>
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-bg min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <BrandMark />

        <div className="card p-6">
          <h1 className="text-[20px] font-extrabold mb-1">Create your account</h1>
          <p className="text-[12.5px] mb-5" style={{ color: 'var(--text-2)' }}>
            Start your free trial — no credit card required
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Company name</label>
              <input className="input w-full" type="text" placeholder="Seakraft Logistics" value={form.companyName} onChange={set('companyName')} required autoFocus />
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>First name</label>
                <input className="input w-full" type="text" placeholder="John" value={form.firstName} onChange={set('firstName')} required />
              </div>
              <div className="flex-1">
                <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Last name</label>
                <input className="input w-full" type="text" placeholder="Smith" value={form.lastName} onChange={set('lastName')} required />
              </div>
            </div>

            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Work email</label>
              <input className="input w-full" type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} required />
            </div>

            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Password</label>
              <input className="input w-full" type="password" placeholder="Min 8 characters" value={form.password} onChange={set('password')} required minLength={8} />
            </div>

            {error && (
              <div className="rounded-lg px-3 py-2 text-[12px]"
                style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-1" style={{ padding: '10px', fontSize: 13 }}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-[12px] mt-4" style={{ color: 'var(--text-3)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold" style={{ color: 'var(--blue)' }}>Sign in</Link>
          </p>
        </div>

        <p className="text-center text-[11px] mt-4" style={{ color: 'var(--text-3)' }}>
          Susea · Free trial · No credit card required
        </p>
      </div>
    </div>
  );
}
