'use client';

import Icon from '@/components/ui/Icon';

function getAge(fetchedAt) {
  if (!fetchedAt) return null;
  return Math.floor((Date.now() - new Date(fetchedAt).getTime()) / 60000); // minutes
}

export default function FreshnessChip({ fetchedAt, source, onRefresh, loading }) {
  const mins = getAge(fetchedAt);
  if (mins === null) return null;

  let color, icon, label;
  if (mins < 30) {
    color = 'var(--green)';
    icon  = 'circle-check';
    label = mins < 2 ? 'Just fetched' : `Fetched ${mins}m ago`;
  } else if (mins < 120) {
    color = 'var(--amber)';
    icon  = 'clock';
    label = `Fetched ${mins < 60 ? `${mins}m` : `${Math.floor(mins / 60)}h ${mins % 60}m`} ago`;
  } else {
    color = 'var(--red)';
    icon  = 'alert-triangle';
    label = `Rates may be outdated · ${Math.floor(mins / 60)}h ago`;
  }

  const sourceLabelMap = { live: 'Live', cache: 'Cached', mock: 'Demo' };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
        style={{ background: `color-mix(in oklab, ${color} 12%, transparent)`, border: `1px solid color-mix(in oklab, ${color} 30%, transparent)`, color }}>
        <Icon name={icon} size={11} />
        {label}
        {source && <span className="opacity-60 font-normal">· {sourceLabelMap[source] ?? source}</span>}
      </div>

      <button
        onClick={onRefresh}
        disabled={loading}
        title="Refresh rates"
        className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold transition-all"
        style={{
          background: mins >= 120
            ? `color-mix(in oklab, var(--blue) 12%, transparent)`
            : 'var(--card-2)',
          border: `1px solid ${mins >= 120 ? 'color-mix(in oklab, var(--blue) 30%, transparent)' : 'var(--border)'}`,
          color: mins >= 120 ? 'var(--blue)' : 'var(--text-2)',
        }}>
        <Icon name="refresh-cw" size={11} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
        Refresh
      </button>
    </div>
  );
}
