'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

function ageLabel(fetchedAt) {
  if (!fetchedAt) return '';
  const mins = Math.floor((Date.now() - new Date(fetchedAt).getTime()) / 60000);
  if (mins < 2)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function ageColor(fetchedAt) {
  if (!fetchedAt) return 'var(--text-3)';
  const mins = Math.floor((Date.now() - new Date(fetchedAt).getTime()) / 60000);
  if (mins < 30)  return 'var(--green)';
  if (mins < 120) return 'var(--amber)';
  return 'var(--red)';
}

const SOURCE_ICON = { live: 'zap', cache: 'archive', mock: 'flask-conical' };

export default function RateHistoryPanel({ onRestore }) {
  const [searches, setSearches] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetch('/api/rate-searches')
      .then((r) => r.json())
      .then((d) => setSearches(d.searches || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card overflow-hidden" style={{ minWidth: 220 }}>
      <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
        <Icon name="history" size={13} style={{ color: 'var(--blue-bright)' }} />
        <span className="text-[12px] font-bold">Search History</span>
        {searches.length > 0 && (
          <span className="chip ml-auto" style={{ fontSize: 9, padding: '1px 6px' }}>{searches.length}</span>
        )}
      </div>

      <div style={{ maxHeight: 440, overflowY: 'auto' }}>
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Icon name="loader" size={16} style={{ color: 'var(--text-3)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : searches.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Icon name="search" size={22} style={{ color: 'var(--text-3)', margin: '0 auto 8px' }} />
            <div className="text-[12px]" style={{ color: 'var(--text-3)' }}>No searches yet</div>
          </div>
        ) : (
          searches.map((s) => (
            <button key={s.id} onClick={() => onRestore && onRestore(s)}
              className="w-full text-left px-4 py-3 transition"
              style={{ borderBottom: '1px solid var(--border)' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'color-mix(in oklab, var(--blue) 4%, transparent)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[12px] font-semibold truncate" title={s.fromCode}>{s.fromCode}</span>
                <Icon name="arrow-right" size={9} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                <span className="text-[12px] font-semibold truncate" title={s.toCode}>{s.toCode}</span>
                <span className="tag ml-auto shrink-0" style={{ fontSize: 8.5 }}>{s.container}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10.5px]" style={{ color: 'var(--text-3)' }}>
                <span style={{ color: ageColor(s.fetchedAt) }}>{ageLabel(s.fetchedAt)}</span>
                {s.source && (
                  <>
                    <span>·</span>
                    <Icon name={SOURCE_ICON[s.source] || 'database'} size={9} />
                    <span className="capitalize">{s.source}</span>
                  </>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      <div className="px-4 py-2 border-t text-[10.5px]" style={{ borderColor: 'var(--border)', color: 'var(--text-3)' }}>
        Click any row to restore results
      </div>
    </div>
  );
}
