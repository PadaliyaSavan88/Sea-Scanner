'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import OrgProfileDrawer from '@/components/layout/OrgProfileDrawer';

export default function Topbar({ theme, onToggleTheme, active }) {
  const router               = useRouter();
  const [me, setMe]          = useState(null);
  const [open, setOpen]      = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const ref                  = useRef(null);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => { if (d.email) setMe(d); }).catch(() => {});
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handle(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  const initials = me?.email ? me.email.slice(0, 2).toUpperCase() : 'AK';
  const display  = me?.email?.split('@')[0] || 'Arjun K.';

  return (
    <header className="card-glass flex items-center gap-2.5 px-3 py-2.5 mb-5 flex-nowrap min-w-0" style={{ borderRadius: 14 }}>
      {/* Breadcrumb — collapses on small */}
      <div className="hidden xl:flex items-center gap-2 pr-3 border-r shrink-0" style={{ borderColor: 'var(--border)' }}>
        <Icon name="command" size={14} className="opacity-70" />
        <span className="text-[12px]" style={{ color: 'var(--text-2)' }}>Pricing OS</span>
        <Icon name="chevron-right" size={12} style={{ color: 'var(--text-3)' }} />
        <span className="text-[12px] font-semibold">{active || 'Dashboard'}</span>
      </div>

      {/* Search */}
      <div className="search-ring flex-1 min-w-0 max-w-[440px]">
        <div className="relative">
          <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input className="input pl-9 pr-12" placeholder="Search lanes, carriers, quotes…" />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border" style={{ borderColor: 'var(--border)', color: 'var(--text-3)' }}>⌘K</span>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0" />

      {/* Status — only on wide screens */}
      <div className="hidden 2xl:flex items-center gap-2 px-2.5 py-1.5 rounded-lg shrink-0 whitespace-nowrap" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
        <span className="pulse-dot" />
        <span className="text-[11px] font-mono" style={{ color: 'var(--text-2)' }}>SYNC 09:14 GMT</span>
      </div>

      {/* AI assistant */}
      <button className="btn shrink-0 whitespace-nowrap">
        <Icon name="sparkles" size={14} style={{ color: 'var(--amber)' }} />
        <span className="hidden lg:inline">Susea AI</span>
        <span className="font-mono text-[10px] px-1 py-0.5 rounded hidden lg:inline" style={{ background: 'color-mix(in oklab, var(--amber) 15%, transparent)', color: 'var(--amber)' }}>BETA</span>
      </button>

      {/* Theme toggle */}
      <div className="theme-toggle shrink-0" onClick={onToggleTheme} role="switch" aria-checked={theme === 'light'}>
        <div className="knob">
          <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={12} />
        </div>
      </div>

      {/* Notifications */}
      <button className="btn btn-ghost relative shrink-0" style={{ padding: '8px 10px' }}>
        <Icon name="bell" size={15} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: 'var(--orange)', boxShadow: '0 0 8px var(--orange)' }} />
      </button>

      {/* Profile + logout dropdown */}
      <div className="relative shrink-0" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg whitespace-nowrap"
          style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
          <div className="w-6 h-6 rounded-md grid place-items-center text-[10px] font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg, #4A82D9, #2A5DB8)', color: 'white' }}>
            {initials}
          </div>
          <span className="text-[12px] font-semibold hidden md:inline">{display}</span>
          <Icon name="chevron-down" size={12} className="opacity-60 hidden md:inline" />
        </button>

        {open && (
          <div className="absolute right-0 mt-1.5 w-48 rounded-xl overflow-hidden z-50"
            style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px -8px rgba(0,0,0,0.25)' }}>
            <div className="px-3 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[11px] font-semibold truncate">{display}</div>
              <div className="text-[10.5px] truncate" style={{ color: 'var(--text-3)' }}>{me?.email || ''}</div>
            </div>
            <button
              onClick={() => { setOpen(false); setProfileOpen(true); }}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-[12px] hover:bg-[var(--card-2)] transition-colors">
              <Icon name="user" size={13} style={{ color: 'var(--text-2)' }} />
              My Profile
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-[12px] hover:bg-[var(--card-2)] transition-colors"
              style={{ color: 'var(--red)' }}>
              <Icon name="log-out" size={13} />
              Sign out
            </button>
          </div>
        )}
      </div>

      <OrgProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onUpdated={(u) => setMe(u)}
      />
    </header>
  );
}
