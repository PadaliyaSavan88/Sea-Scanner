'use client';

import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';

const NAV = [
  { id: 'Dashboard',    icon: 'layout-dashboard' },
  { id: 'Organisations', icon: 'building-2'      },
  { id: 'Plans',        icon: 'layers'            },
  { id: 'Super Admins', icon: 'shield-check'      },
];

export default function AdminLayout({ children, active, onNav, me }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  return (
    <div className="page-bg min-h-screen flex">
      {/* Sidebar */}
      <aside className="card-glass shrink-0 flex flex-col border-r"
        style={{ width: 220, borderColor: 'var(--border)', borderRadius: 0, minHeight: '100vh' }}>
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="brand-mark" style={{ width: 28, height: 28, borderRadius: 7 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,1)" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,5)" stroke="white" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="text-[13px] font-bold">Susea</div>
            <div className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'var(--orange)' }}>Admin Console</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              className={`nav-item w-full text-left ${active === item.id ? 'active' : ''}`}
            >
              <Icon name={item.icon} size={14} />
              <span className="text-[12.5px]">{item.id}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
          {me && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className="w-6 h-6 rounded-full grid place-items-center text-[9px] font-bold shrink-0"
                style={{ background: 'var(--orange)', color: 'white' }}>
                {me.email?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold truncate">{me.email}</div>
                <div className="text-[9px]" style={{ color: 'var(--text-3)' }}>Super Admin</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-ghost w-full" style={{ fontSize: 11, justifyContent: 'flex-start' }}>
            <Icon name="log-out" size={12} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 p-5 overflow-auto">
        {children}
      </main>
    </div>
  );
}
