'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

export default function OrgProfileDrawer({ open, onClose, onUpdated }) {
  const [profile,   setProfile]   = useState(null);
  const [form,      setForm]      = useState({ firstName: '', lastName: '' });
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState('');
  const [pwForm,    setPwForm]    = useState({ current: '', next: '', confirm: '' });
  const [pwSaving,  setPwSaving]  = useState(false);
  const [pwError,   setPwError]   = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [showPw,    setShowPw]    = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(''); setSuccess('');
    fetch('/api/user-profile')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setError(d.error); return; }
        const u = d.user ?? d;
        setProfile(u);
        setForm({ firstName: u.firstName || '', lastName: u.lastName || '' });
      })
      .catch(() => setError('Failed to load profile.'));
  }, [open]);

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const res = await fetch('/api/user-profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      const u = data.user ?? data;
      setProfile(u);
      setSuccess('Profile saved.');
      onUpdated?.(u);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) { setPwError('Passwords do not match.'); return; }
    if (pwForm.next.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    setPwSaving(true); setPwError(''); setPwSuccess('');
    try {
      const res = await fetch('/api/user-profile/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to change password');
      setPwSuccess('Password changed.');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) { setPwError(err.message); }
    finally { setPwSaving(false); }
  }

  if (!open) return null;

  const initials = profile
    ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || '?'
    : '?';

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 flex flex-col overflow-hidden"
        style={{ width: 440, background: 'var(--card)', borderLeft: '1px solid var(--border)' }}>

        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="w-9 h-9 rounded-full grid place-items-center text-[13px] font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg, #4A82D9, #2A5DB8)', color: 'white' }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-[14px]">My Profile</div>
            <div className="text-[11.5px] truncate" style={{ color: 'var(--text-3)' }}>
              {profile?.email || 'Loading…'}
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}>
            <Icon name="x" size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Role badge */}
          {profile && (
            <div className="mx-5 mt-4 rounded-lg px-4 py-3 flex items-center gap-3 text-[12px]"
              style={{ background: 'color-mix(in oklab, var(--blue) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--blue) 20%, transparent)' }}>
              <Icon name="shield-check" size={13} style={{ color: 'var(--blue)', flexShrink: 0 }} />
              <span style={{ color: 'var(--text-3)' }}>Role: </span>
              <span className="font-semibold capitalize">{profile.role?.replace('_', ' ') || 'Org Admin'}</span>
            </div>
          )}

          {/* Profile form */}
          <form onSubmit={handleSave} className="px-5 py-4 flex flex-col gap-3">
            <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>
              Account Details
            </div>

            <div>
              <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>Email</label>
              <input className="input w-full" value={profile?.email || ''} readOnly
                style={{ opacity: 0.65, cursor: 'not-allowed' }} />
            </div>

            {[
              { label: 'First Name', key: 'firstName', placeholder: 'First name' },
              { label: 'Last Name',  key: 'lastName',  placeholder: 'Last name'  },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                <input className="input w-full" type="text" placeholder={placeholder}
                  value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
              </div>
            ))}

            {error && (
              <div className="rounded-lg px-3 py-2 text-[12px]"
                style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg px-3 py-2 text-[12px]"
                style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                {success}
              </div>
            )}

            <button type="submit" disabled={saving} className="btn btn-primary w-full" style={{ fontSize: 12 }}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>

          <div className="mx-5 border-t" style={{ borderColor: 'var(--border)' }} />

          {/* Password change */}
          <div className="px-5 py-4">
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="flex items-center gap-2 text-[12px] font-semibold mb-3 w-full"
              style={{ color: 'var(--text-2)' }}
            >
              <Icon name={showPw ? 'chevron-down' : 'chevron-right'} size={13} />
              Change Password
            </button>

            {showPw && (
              <form onSubmit={handlePasswordChange} className="flex flex-col gap-3">
                {[
                  { label: 'Current Password',     key: 'current' },
                  { label: 'New Password',          key: 'next'    },
                  { label: 'Confirm New Password',  key: 'confirm' },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                    <input className="input w-full" type="password"
                      value={pwForm[key]} onChange={(e) => setPwForm((f) => ({ ...f, [key]: e.target.value }))} />
                  </div>
                ))}

                {pwError && (
                  <div className="rounded-lg px-3 py-2 text-[12px]"
                    style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
                    {pwError}
                  </div>
                )}
                {pwSuccess && (
                  <div className="rounded-lg px-3 py-2 text-[12px]"
                    style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                    {pwSuccess}
                  </div>
                )}

                <button type="submit" disabled={pwSaving} className="btn btn-ghost w-full" style={{ fontSize: 12 }}>
                  {pwSaving ? 'Changing…' : 'Change Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
