'use client';

import { useEffect, useRef } from 'react';
import Icon from '@/components/ui/Icon';
import { PE_PORTS } from '@/lib/data/ports';

export default function PEPortField({ label, port, icon, isOpen, onOpen, onClose, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, onClose]);

  return (
    <div ref={ref} className="relative">
      <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>{label}</div>
      <button
        onClick={onOpen}
        className="input w-full text-left flex items-center justify-between gap-3"
        type="button"
        style={{ borderColor: isOpen ? 'var(--blue)' : 'var(--border)', boxShadow: isOpen ? '0 0 0 3px rgba(74,130,217,0.15)' : undefined }}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Icon name={icon} size={14} className="opacity-70 shrink-0" />
          <span className="font-semibold truncate">{port.name}</span>
          <span className="font-mono text-[10px] shrink-0" style={{ color: 'var(--text-3)' }}>· {port.code}</span>
        </span>
        <Icon name="chevron-down" size={14} className="opacity-60" />
      </button>
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', boxShadow: '0 24px 64px -16px rgba(0,0,0,0.45)' }}>
          <div className="p-2 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="relative">
              <Icon name="search" size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
              <input autoFocus defaultValue="" placeholder="Search port name or UN/LOCODE…" className="input pl-8" />
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto">
            <div className="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Suggested</div>
            {PE_PORTS.slice(0, 6).map((p) => (
              <button key={p.code} onClick={() => onPick(p)} className="w-full px-3 py-2 flex items-center gap-3 text-left hover:bg-[var(--card-hover)] transition">
                <div className="w-8 h-8 rounded-md grid place-items-center shrink-0" style={{ background: 'color-mix(in oklab, var(--blue) 10%, transparent)', color: 'var(--blue-bright)' }}>
                  <Icon name="anchor" size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold flex items-center gap-2">
                    {p.name}
                    <span className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>{p.code}</span>
                  </div>
                  <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{p.country} · {p.region}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px]" style={{ color: 'var(--text-3)' }}>Congestion</div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-12 h-1 rounded-full" style={{ background: 'var(--border)' }}>
                      <div className="h-full rounded-full" style={{ width: p.congestion + '%', background: p.congestion > 35 ? 'var(--orange)' : p.congestion > 20 ? 'var(--amber)' : 'var(--green)' }} />
                    </div>
                    <span className="font-mono text-[10px]">{p.congestion}%</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
