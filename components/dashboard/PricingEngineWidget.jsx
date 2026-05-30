'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import Field from '@/components/ui/Field';
import FauxSelect from '@/components/ui/FauxSelect';

export default function PricingEngineWidget() {
  const [container, setContainer] = useState('40HQ');
  const [incoterm, setIncoterm] = useState('FOB');
  const [shipType, setShipType] = useState('FCL');

  return (
    <div className="card relative overflow-hidden mb-5">
      {/* Ambient gradient */}
      <div className="absolute inset-0 opacity-60 pointer-events-none" style={{
        background: 'radial-gradient(800px 280px at 0% 0%, rgba(74,130,217,0.10), transparent 60%), radial-gradient(600px 240px at 100% 0%, rgba(240,112,32,0.07), transparent 60%)'
      }} />
      <div className="absolute inset-0 grid-overlay opacity-40 pointer-events-none" />

      <div className="relative p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="tag">PRICING ENGINE</div>
              <span className="chip chip-blue"><span className="pulse-dot" style={{ width: 6, height: 6, background: 'var(--blue)' }} /> Live</span>
            </div>
            <div className="text-[20px] font-bold tracking-tight">Find the best ocean freight quote</div>
            <div className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-2)' }}>Search 41 carriers across 2,418 lanes — results stream in under 4 seconds.</div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn"><Icon name="bookmark" size={13} /> Saved Searches</button>
            <button className="btn"><Icon name="history" size={13} /> History</button>
          </div>
        </div>

        {/* Origin → Destination */}
        <div className="grid grid-cols-12 gap-3 mb-3">
          <div className="col-span-12 md:col-span-5">
            <Field label="Origin Port" icon="map-pin">
              <FauxSelect value="Nhava Sheva (INNSA)" hint="IN · West" />
            </Field>
          </div>
          <div className="col-span-12 md:col-span-2 flex items-end justify-center pb-1">
            <button className="w-9 h-9 rounded-full grid place-items-center" style={{ background: 'var(--card-2)', border: '1px solid var(--border-strong)', color: 'var(--blue-bright)', boxShadow: 'var(--glow-blue)' }}>
              <Icon name="arrow-right-left" size={15} />
            </button>
          </div>
          <div className="col-span-12 md:col-span-5">
            <Field label="Destination Port" icon="anchor">
              <FauxSelect value="Jebel Ali (AEJEA)" hint="AE · Gulf" />
            </Field>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3 mb-4">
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

        {/* Incoterms pills + action */}
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider mr-1" style={{ color: 'var(--text-3)' }}>Incoterms</span>
            {['EXW', 'FOB', 'CIF', 'DDP', 'DAP'].map((t) => (
              <button key={t} onClick={() => setIncoterm(t)} className="px-2.5 py-1 rounded-md text-[11px] font-semibold transition" style={{
                background: incoterm === t ? 'color-mix(in oklab, var(--orange) 18%, transparent)' : 'var(--card-2)',
                border: '1px solid ' + (incoterm === t ? 'color-mix(in oklab, var(--orange) 45%, transparent)' : 'var(--border)'),
                color: incoterm === t ? 'var(--orange)' : 'var(--text-2)',
              }}>{t}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button className="btn"><Icon name="settings-2" size={13} /> Advanced</button>
            <button className="btn btn-primary"><Icon name="radar" size={14} /> Search rates</button>
          </div>
        </div>
      </div>
    </div>
  );
}
