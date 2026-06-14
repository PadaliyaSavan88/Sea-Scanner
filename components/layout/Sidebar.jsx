'use client';

import Icon from '@/components/ui/Icon';

const groups = [
  {
    label: 'Operate', items: [
      { id: 'Pricing Engine', icon: 'radar'     },
      { id: 'Quotations',     icon: 'file-text' },
    ],
  },
  {
    label: 'CRM', items: [
      { id: 'Clients',         icon: 'building'   },
      { id: 'Leads',           icon: 'target'     },
      { id: 'RFQs',            icon: 'file-text'  },
    ],
  },
  {
    label: 'Manage', items: [
      { id: 'Shipping Lines',  icon: 'building-2' },
      { id: 'Carrier Agents',  icon: 'users'      },
      { id: 'Agent Accounts',  icon: 'user-check' },
    ],
  },
];

export default function Sidebar({ active, onNav }) {
  return (
    <aside className="card-glass flex flex-col" style={{ width: 240, position: 'sticky', top: 16, height: 'calc(100vh - 32px)', borderRadius: 16 }}>
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
        <div className="brand-mark">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,1)" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <path d="M3 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0" transform="translate(-2,5)" stroke="white" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-bold tracking-tight leading-tight">Susea</div>
          <div className="text-[10px]" style={{ color: 'var(--text-3)' }}>Ocean Freight OS</div>
        </div>
        <div className="chip chip-blue" style={{ padding: '2px 6px', fontSize: 9 }}>v3.2</div>
      </div>

      {/* Workspace switcher */}
      <div className="px-3 mb-2">
        <button className="w-full flex items-center gap-2.5 p-2 rounded-lg border" style={{ borderColor: 'var(--border)', background: 'var(--card-2)' }}>
          <div className="w-7 h-7 rounded-md grid place-items-center text-[10px] font-bold" style={{ background: 'linear-gradient(135deg, #F07020, #C24F0E)', color: 'white', boxShadow: '0 0 16px -6px rgba(240,112,32,0.7)' }}>SK</div>
          <div className="flex-1 text-left min-w-0">
            <div className="text-[12px] font-semibold truncate">Seakraft Logistics</div>
            <div className="text-[10px]" style={{ color: 'var(--text-3)' }}>Singapore HQ · NVOCC</div>
          </div>
          <Icon name="chevrons-up-down" size={13} className="opacity-60" />
        </button>
      </div>

      {/* Groups */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3 pt-1">
        {groups.map((g) => (
          <div key={g.label} className="mb-3">
            <div className="px-2 mb-1 text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--text-3)' }}>{g.label}</div>
            <div className="flex flex-col gap-0.5">
              {g.items.map((it) => (
                <div
                  key={it.id}
                  className={'nav-item ' + (active === it.id ? 'active' : '')}
                  onClick={() => onNav && onNav(it.id)}
                >
                  <Icon name={it.icon} size={15} />
                  <span className="flex-1">{it.id}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer status */}
      <div className="border-t px-3 py-3" style={{ borderColor: 'var(--border)' }}>
        <div className="rounded-lg p-2.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-1.5 whitespace-nowrap">
            <span className="pulse-dot shrink-0" />
            <div className="text-[11px] font-semibold">Live feed</div>
            <div className="ml-auto text-[10px] font-mono shrink-0" style={{ color: 'var(--text-3)' }}>147ms</div>
          </div>
          <div className="text-[10.5px] leading-snug" style={{ color: 'var(--text-2)' }}>
            9 carriers · 2,418 lanes synced
          </div>
        </div>
      </div>
    </aside>
  );
}
