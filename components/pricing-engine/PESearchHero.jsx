'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import Field from '@/components/ui/Field';
import FauxSelect from '@/components/ui/FauxSelect';
import PEPortField from './PEPortField';

const recent = [
  { from: 'Nhava Sheva', to: 'Jebel Ali', ago: '12m ago' },
  { from: 'Mundra', to: 'Rotterdam', ago: '1h ago' },
  { from: 'Chennai', to: 'Singapore', ago: '3h ago' },
];

const aiPicks = [
  { from: 'Pipavav', to: 'New York', reason: 'rates dropped 11% this week' },
  { from: 'Mundra', to: 'Hamburg', reason: 'your top lane · validity expires Fri' },
  { from: 'Chennai', to: 'Durban', reason: 'AI sees +14% capacity opening' },
];

export default function PESearchHero({ search, setSearch, onSearch, loading }) {
  const [openPicker, setOpenPicker] = useState(null); // 'origin' | 'destination' | null
  const [container, setContainer] = useState(search.container);
  const [incoterm, setIncoterm] = useState(search.incoterm);
  const [shipType, setShipType] = useState(search.shipType);
  const [direct, setDirect] = useState(true);
  const [free, setFree] = useState(14);

  function handleSearch() {
    if (onSearch) onSearch({ container, shipType, incoterm, direct, free });
  }

  return (
    <div className="card relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none opacity-70" style={{
        background: 'radial-gradient(900px 320px at 0% 0%, rgba(74,130,217,0.12), transparent 60%), radial-gradient(700px 260px at 100% 0%, rgba(240,112,32,0.08), transparent 60%)'
      }} />
      <div className="absolute inset-0 grid-overlay opacity-40 pointer-events-none" />

      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <div className="tag">PRICING ENGINE · LIVE</div>
              <span className="chip chip-blue whitespace-nowrap"><span className="pulse-dot" style={{ width: 6, height: 6, background: 'var(--blue)' }} /> Streaming 8 carriers</span>
              <span className="chip chip-amber whitespace-nowrap"><Icon name="sparkles" size={10} /> AI route engine v3.2</span>
            </div>
            <div className="text-[22px] font-extrabold tracking-tight">Search ocean freight in real time</div>
            <div className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-2)' }}>
              Quote in seconds across 41 carriers · live BAF & PSS · transshipment-aware routing
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button className="btn whitespace-nowrap"><Icon name="bookmark" size={13} /> Saved searches · 12</button>
            <button className="btn whitespace-nowrap"><Icon name="history" size={13} /> History</button>
          </div>
        </div>

        {/* Origin → Destination */}
        <div className="grid grid-cols-12 gap-2.5 mb-3">
          <div className="col-span-12 md:col-span-5">
            <PEPortField
              label="Origin Port"
              port={search.origin}
              icon="map-pin"
              isOpen={openPicker === 'origin'}
              onOpen={() => setOpenPicker(openPicker === 'origin' ? null : 'origin')}
              onClose={() => setOpenPicker(null)}
              onPick={(p) => { setSearch({ ...search, origin: p }); setOpenPicker(null); }}
            />
          </div>
          <div className="col-span-12 md:col-span-2 flex items-end justify-center pb-1">
            <button onClick={() => setSearch({ ...search, origin: search.destination, destination: search.origin })} className="w-10 h-10 rounded-full grid place-items-center transition" style={{ background: 'var(--card-2)', border: '1px solid var(--border-strong)', color: 'var(--blue-bright)', boxShadow: 'var(--glow-blue)' }}>
              <Icon name="arrow-right-left" size={16} />
            </button>
          </div>
          <div className="col-span-12 md:col-span-5">
            <PEPortField
              label="Destination Port"
              port={search.destination}
              icon="anchor"
              isOpen={openPicker === 'destination'}
              onOpen={() => setOpenPicker(openPicker === 'destination' ? null : 'destination')}
              onClose={() => setOpenPicker(null)}
              onPick={(p) => { setSearch({ ...search, destination: p }); setOpenPicker(null); }}
            />
          </div>
        </div>

        {/* Secondary row */}
        <div className="grid grid-cols-12 gap-2.5 mb-3.5">
          <div className="col-span-6 md:col-span-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Container</div>
            <div className="flex gap-1 rounded-lg p-1" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              {['20GP', '40GP', '40HQ'].map((c) => (
                <button key={c} onClick={() => setContainer(c)} className="flex-1 py-1.5 text-[11.5px] font-semibold rounded-md transition" style={{
                  background: container === c ? 'color-mix(in oklab, var(--blue) 16%, transparent)' : 'transparent',
                  color: container === c ? 'var(--blue-bright)' : 'var(--text-2)',
                  boxShadow: container === c ? 'inset 0 0 0 1px color-mix(in oklab, var(--blue) 40%, transparent)' : 'none',
                }}>{c}</button>
              ))}
            </div>
          </div>
          <div className="col-span-6 md:col-span-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Type</div>
            <div className="flex gap-1 rounded-lg p-1" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              {['FCL', 'LCL'].map((c) => (
                <button key={c} onClick={() => setShipType(c)} className="flex-1 py-1.5 text-[11.5px] font-semibold rounded-md transition" style={{
                  background: shipType === c ? 'color-mix(in oklab, var(--blue) 16%, transparent)' : 'transparent',
                  color: shipType === c ? 'var(--blue-bright)' : 'var(--text-2)',
                }}>{c}</button>
              ))}
            </div>
          </div>
          <div className="col-span-12 md:col-span-3">
            <Field label="Commodity" icon="package">
              <FauxSelect value="Textiles · HSN 5407" />
            </Field>
          </div>
          <div className="col-span-6 md:col-span-2">
            <Field label="Sailing Date" icon="calendar">
              <FauxSelect value="03 — 17 Jun" />
            </Field>
          </div>
          <div className="col-span-6 md:col-span-3">
            <Field label="Carriers" icon="filter">
              <FauxSelect value="All carriers" hint="9 active" />
            </Field>
          </div>
        </div>

        {/* Pills row: Incoterms + Free days + Routing */}
        <div className="flex flex-wrap items-center gap-4 gap-y-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Incoterms</span>
            {['EXW', 'FOB', 'CFR', 'CIF', 'DDP'].map((t) => (
              <button key={t} onClick={() => setIncoterm(t)} className="px-2.5 py-1 rounded-md text-[11px] font-semibold transition whitespace-nowrap" style={{
                background: incoterm === t ? 'color-mix(in oklab, var(--orange) 18%, transparent)' : 'var(--card-2)',
                border: '1px solid ' + (incoterm === t ? 'color-mix(in oklab, var(--orange) 45%, transparent)' : 'var(--border)'),
                color: incoterm === t ? 'var(--orange)' : 'var(--text-2)',
              }}>{t}</button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Free Days ≥</span>
            <div className="flex items-center gap-2 rounded-lg px-2 py-1" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              <button onClick={() => setFree(Math.max(0, free - 1))} className="w-5 h-5 rounded grid place-items-center" style={{ color: 'var(--text-2)' }}><Icon name="minus" size={12} /></button>
              <span className="font-mono font-semibold text-[12px] w-6 text-center">{free}d</span>
              <button onClick={() => setFree(Math.min(30, free + 1))} className="w-5 h-5 rounded grid place-items-center" style={{ color: 'var(--text-2)' }}><Icon name="plus" size={12} /></button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Routing</span>
            <div className="flex gap-1 rounded-lg p-1" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              {[{ k: true, l: 'Direct only' }, { k: false, l: 'Include T/S' }].map((o) => (
                <button key={o.l} onClick={() => setDirect(o.k)} className="px-2.5 py-1 text-[11px] font-semibold rounded-md transition" style={{
                  background: direct === o.k ? 'color-mix(in oklab, var(--blue) 16%, transparent)' : 'transparent',
                  color: direct === o.k ? 'var(--blue-bright)' : 'var(--text-2)',
                }}>{o.l}</button>
              ))}
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button className="btn whitespace-nowrap"><Icon name="settings-2" size={13} /> Advanced</button>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="btn btn-primary whitespace-nowrap"
              style={{ opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading
                ? <><Icon name="loader" size={14} style={{ animation: 'spin 1s linear infinite' }} /> Searching…</>
                : <><Icon name="radar" size={14} /> Search rates</>
              }
            </button>
          </div>
        </div>

        {/* Recent + AI picks */}
        <div className="border-t pt-3" style={{ borderColor: 'var(--border)' }}>
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-6">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Recently searched</div>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((r) => (
                  <button key={r.from + r.to} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px]" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
                    <Icon name="clock" size={11} style={{ color: 'var(--text-3)' }} />
                    <span className="font-semibold">{r.from}</span>
                    <Icon name="arrow-right" size={10} style={{ color: 'var(--text-3)' }} />
                    <span className="font-semibold">{r.to}</span>
                    <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>· {r.ago}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="col-span-12 md:col-span-6">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <Icon name="sparkles" size={11} style={{ color: 'var(--amber)' }} /> AI route suggestions
              </div>
              <div className="flex flex-wrap gap-1.5">
                {aiPicks.map((r) => (
                  <button key={r.from + r.to} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px]" style={{ background: 'color-mix(in oklab, var(--amber) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--amber) 30%, transparent)' }}>
                    <span className="font-semibold">{r.from}</span>
                    <Icon name="arrow-right" size={10} style={{ color: 'var(--text-3)' }} />
                    <span className="font-semibold">{r.to}</span>
                    <span className="text-[10px]" style={{ color: 'var(--amber)' }}>· {r.reason}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
