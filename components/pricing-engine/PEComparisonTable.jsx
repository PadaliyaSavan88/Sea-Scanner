'use client';

import { useState, useMemo } from 'react';
import React from 'react';
import Icon from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';
import PEBreakdownRow from './PEBreakdownRow';

const SOURCE_BADGE = {
  live:  { label: 'Live',       tone: 'green',  icon: 'zap'        },
  cache: { label: 'Cached',     tone: 'amber',  icon: 'archive'    },
  mock:  { label: 'Mock data',  tone: 'blue',   icon: 'flask-conical' },
};

export default function PEComparisonTable({ rows, onOpenBreakdown, loading, search, dataSource, cachedAt }) {
  const [sort, setSort] = useState({ key: 'total', dir: 'asc' });
  const [expanded, setExpanded] = useState(null);
  const [pinned, setPinned] = useState({});
  const [selected, setSelected] = useState({});

  const enriched = useMemo(() => rows.map((r) => ({ ...r, total: r.ocean + r.baf + r.caf + r.thc + r.doc + r.isps + r.pss })), [rows]);
  const cheapest = Math.min(...enriched.map((r) => r.total));
  const fastest = Math.min(...enriched.map((r) => r.transit));

  const sorted = useMemo(() => {
    const arr = [...enriched];
    arr.sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      if (typeof av === 'number') return sort.dir === 'asc' ? av - bv : bv - av;
      return sort.dir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    arr.sort((a, b) => (pinned[b.code] ? 1 : 0) - (pinned[a.code] ? 1 : 0));
    return arr;
  }, [enriched, sort, pinned]);

  const colSort = (key) => () => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));
  const sortIcon = (key) => (sort.key !== key ? null : <Icon name={sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'} size={10} />);

  const Th = ({ k, children, align = 'left', sub, style, sticky }) => {
    const stickyStyle = sticky ? { position: 'sticky', left: sticky.left, right: sticky.right, background: 'color-mix(in oklab, var(--card) 95%, transparent)', zIndex: 5, minWidth: sticky.minWidth } : {};
    return (
      <th onClick={k ? colSort(k) : undefined} className={'select-none ' + (k ? 'cursor-pointer' : '') + ' transition ' + (align === 'right' ? 'text-right' : '')} style={{ whiteSpace: 'nowrap', ...stickyStyle, ...style }}>
        <div className={'flex items-center gap-1 ' + (align === 'right' ? 'justify-end' : '')}>
          <span>{children}</span>
          {k && sortIcon(k)}
        </div>
        {sub && <div className="font-mono text-[9px] mt-0.5" style={{ color: 'var(--text-3)', textTransform: 'none', letterSpacing: 0 }}>{sub}</div>}
      </th>
    );
  };

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 p-3.5 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 min-w-0">
          {loading ? (
            <div className="flex items-center gap-2">
              <Icon name="loader" size={13} style={{ color: 'var(--blue)', animation: 'spin 1s linear infinite' }} />
              <span className="text-[14px] font-bold" style={{ color: 'var(--text-2)' }}>Fetching live rates…</span>
            </div>
          ) : (
            <div className="text-[14px] font-bold truncate">
              {rows.length} carrier{rows.length !== 1 ? 's' : ''}
              {search ? ` · ${search.origin?.code ?? ''} → ${search.destination?.code ?? ''} · 1×${search.container ?? '40HQ'}` : ''}
            </div>
          )}
          {!loading && dataSource && (() => {
            const badge = SOURCE_BADGE[dataSource];
            if (!badge) return null;
            return (
              <span className={`chip chip-${badge.tone} whitespace-nowrap`}>
                {badge.tone === 'green' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                <Icon name={badge.icon} size={9} /> {badge.label}
              </span>
            );
          })()}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button className="btn btn-ghost"><Icon name="git-compare-arrows" size={13} /> Compare {Object.keys(selected).filter((k) => selected[k]).length || ''}</button>
          <button className="btn btn-ghost"><Icon name="columns-3" size={13} /> Columns</button>
          <button className="btn btn-ghost"><Icon name="sliders-horizontal" size={13} /> Filter</button>
          <button className="btn"><Icon name="download" size={13} /> Export</button>
          <button className="btn btn-primary"><Icon name="file-text" size={13} /> Quote selected</button>
        </div>
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="relative">
          <div className="h-1 w-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <div className="h-full" style={{ width: '40%', background: 'var(--blue)', borderRadius: 2, animation: 'progressBar 1.4s ease-in-out infinite' }} />
          </div>
        </div>
      )}

      <div className="overflow-x-auto" style={{ opacity: loading ? 0.45 : 1, transition: 'opacity 0.2s', pointerEvents: loading ? 'none' : 'auto' }}>
        <table className="tbl" style={{ minWidth: 1500 }}>
          <thead>
            <tr>
              <Th sticky={{ left: 0, minWidth: 28 }} style={{ width: 28 }}><input type="checkbox" /></Th>
              <Th k="name" sticky={{ left: 28, minWidth: 280 }}>Carrier</Th>
              <Th k="ocean" align="right">Ocean</Th>
              <Th k="total" align="right">Landed</Th>
              <Th k="transit">Transit</Th>
              <Th>ETD / ETA</Th>
              <Th k="free">Free</Th>
              <Th>Validity</Th>
              <Th>Route</Th>
              <Th>Vessel · Voyage</Th>
              <Th k="isps" align="right">ISPS</Th>
              <Th k="pss" align="right">PSS</Th>
              <Th>Cutoff</Th>
              <Th k="frequency">Freq</Th>
              <Th k="rel">Reliability</Th>
              <Th k="baf" align="right">BAF</Th>
              <Th k="caf" align="right">CAF</Th>
              <Th k="thc" align="right">THC</Th>
              <Th k="doc" align="right">Doc</Th>
              <Th sticky={{ right: 0, minWidth: 120 }}></Th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const isExpanded = expanded === c.code;
              const isAI = c.badges.includes('ai');
              const isCheap = c.total === cheapest;
              const isFast = c.transit === fastest;
              const isPinned = !!pinned[c.code];
              const isSel = !!selected[c.code];
              return (
                <React.Fragment key={c.code}>
                  <tr className={isAI ? 'recommended' : ''}>
                    <td style={{ position: 'sticky', left: 0, background: isAI ? 'color-mix(in oklab, var(--blue) 6%, var(--card))' : 'var(--card)', zIndex: 4 }}>
                      <input type="checkbox" checked={isSel} onChange={(e) => setSelected({ ...selected, [c.code]: e.target.checked })} />
                    </td>
                    <td style={{ position: 'sticky', left: 28, background: isAI ? 'color-mix(in oklab, var(--blue) 6%, var(--card))' : 'var(--card)', zIndex: 4 }}>
                      <div className="flex items-center gap-2.5">
                        <CarrierMark name={c.name} size={32} />
                        <div className="min-w-0">
                          <div className="font-semibold text-[12.5px] truncate">{c.name}</div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                            <span className="tag" style={{ fontSize: 9 }}>SCAC {c.code} · {c.frequency}</span>
                            {isAI && <span className="chip chip-blue" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="sparkles" size={9} /> AI Pick</span>}
                            {isCheap && !isAI && <span className="chip chip-orange" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="tag" size={9} /> Cheapest</span>}
                            {isFast && !isAI && <span className="chip chip-amber" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="rocket" size={9} /> Fastest</span>}
                            {c.badges.includes('reliable') && !isAI && <span className="chip chip-green" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="shield-check" size={9} /> Reliable</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="num text-right font-semibold">${c.ocean.toLocaleString()}</td>
                    <td className="num text-right font-bold" style={{ color: isAI ? 'var(--blue-bright)' : isCheap ? 'var(--orange)' : 'var(--text)' }}>${c.total.toLocaleString()}</td>
                    <td className="num">{c.transit}d</td>
                    <td>
                      <div className="text-[11.5px] font-mono leading-tight">
                        <div>{c.etd}</div>
                        <div style={{ color: 'var(--text-3)' }}>→ {c.eta}</div>
                      </div>
                    </td>
                    <td className="num">{c.free}d</td>
                    <td className="num" style={{ color: 'var(--text-2)' }}>{c.validity}</td>
                    <td>
                      <span className="chip" style={{ fontSize: 10, padding: '1px 6px', color: c.route === 'Direct' ? 'var(--green)' : 'var(--amber)', borderColor: c.route === 'Direct' ? 'color-mix(in oklab, var(--green) 30%, transparent)' : 'color-mix(in oklab, var(--amber) 30%, transparent)', background: c.route === 'Direct' ? 'color-mix(in oklab, var(--green) 10%, transparent)' : 'color-mix(in oklab, var(--amber) 10%, transparent)' }}>{c.route}</span>
                    </td>
                    <td>
                      <div className="text-[11.5px] leading-tight">
                        <div className="font-medium">{c.vessel}</div>
                        <div className="font-mono text-[10px]" style={{ color: 'var(--text-3)' }}>{c.voyage}</div>
                      </div>
                    </td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>${c.isps}</td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>{c.pss ? '$' + c.pss : '—'}</td>
                    <td className="num text-[11px]" style={{ color: 'var(--text-2)' }}>{c.cutoff}</td>
                    <td className="num" style={{ color: 'var(--text-2)' }}>{c.frequency}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="rel-bar"><span style={{ width: c.rel + '%' }} /></div>
                        <span className="num text-[11px]" style={{ color: 'var(--text-2)' }}>{c.rel}</span>
                      </div>
                    </td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>${c.baf}</td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>${c.caf}</td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>${c.thc}</td>
                    <td className="num text-right" style={{ color: 'var(--text-2)' }}>${c.doc}</td>
                    <td style={{ position: 'sticky', right: 0, background: isAI ? 'color-mix(in oklab, var(--blue) 6%, var(--card))' : 'var(--card)', zIndex: 4 }}>
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => setPinned({ ...pinned, [c.code]: !isPinned })} className="btn btn-ghost" style={{ padding: '6px 7px', color: isPinned ? 'var(--orange)' : undefined }} title={isPinned ? 'Unpin' : 'Pin'}><Icon name="pin" size={13} /></button>
                        <button onClick={() => setExpanded(isExpanded ? null : c.code)} className="btn btn-ghost" style={{ padding: '6px 7px' }} title="Breakdown"><Icon name={isExpanded ? 'chevron-up' : 'chevrons-down'} size={13} /></button>
                        <button onClick={() => onOpenBreakdown && onOpenBreakdown(c)} className="btn" style={{ padding: '6px 10px', fontSize: 11 }}>Quote</button>
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={20} style={{ background: 'var(--card-2)', borderBottom: '1px solid var(--border)', padding: 0 }}>
                        <PEBreakdownRow carrier={c} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2.5 flex items-center justify-between text-[11.5px] flex-wrap gap-2" style={{ color: 'var(--text-3)', borderTop: '1px solid var(--border)' }}>
        <span>
          {loading
            ? 'Fetching live rates from SeaRates…'
            : `Showing ${rows.length} carrier${rows.length !== 1 ? 's' : ''} · powered by SeaRates`
          }
        </span>
        <span className="font-mono">
          {dataSource === 'cache' && cachedAt
            ? `Cached ${new Date(cachedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
            : `${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} GMT`
          }
        </span>
      </div>
    </div>
  );
}
