'use client';

import { useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const CARRIER_DATA = [
  { code: 'PCL', name: 'Pacific Crest Lines',    ocean: 1620, transit: 8,  free: 14, validity: '30 Jun', baf: 220, caf: 65, thc: 145, doc: 75, freq: '3 / wk', rel: 92, badge: 'ai' },
  { code: 'TML', name: 'Trident Maritime',        ocean: 1545, transit: 9,  free: 10, validity: '12 Jul', baf: 245, caf: 60, thc: 140, doc: 80, freq: '2 / wk', rel: 88, badge: 'best-price' },
  { code: 'ASL', name: 'Aurora Shipping',         ocean: 1680, transit: 7,  free: 12, validity: '28 Jun', baf: 210, caf: 70, thc: 160, doc: 75, freq: '4 / wk', rel: 95, badge: 'fastest' },
  { code: 'BLF', name: 'Bluefin Freight',         ocean: 1590, transit: 10, free: 14, validity: '05 Jul', baf: 235, caf: 55, thc: 135, doc: 70, freq: '2 / wk', rel: 84 },
  { code: 'NPS', name: 'Neptune Ocean Services',  ocean: 1740, transit: 8,  free: 14, validity: '20 Jul', baf: 200, caf: 70, thc: 150, doc: 85, freq: '3 / wk', rel: 90 },
  { code: 'CAS', name: 'Cascadia Container',      ocean: 1820, transit: 7,  free: 7,  validity: '15 Jul', baf: 215, caf: 65, thc: 155, doc: 80, freq: '3 / wk', rel: 86 },
  { code: 'OBL', name: 'Obelisk Liner',           ocean: 1610, transit: 11, free: 10, validity: '10 Jul', baf: 230, caf: 60, thc: 140, doc: 75, freq: '1 / wk', rel: 78 },
];

export default function CarrierTable() {
  const sortedByTotal = useMemo(() => {
    return CARRIER_DATA.map((c) => ({ ...c, total: c.ocean + c.baf + c.caf + c.thc + c.doc })).sort((a, b) => a.total - b.total);
  }, []);
  const bestPriceTotal = Math.min(...sortedByTotal.map((c) => c.total));
  const fastest = Math.min(...sortedByTotal.map((c) => c.transit));

  return (
    <div className="card mb-5 overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-4 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <div className="text-[15px] font-bold tracking-tight">Carrier Comparison · INNSA → AEJEA · 40HQ</div>
            <span className="chip chip-blue whitespace-nowrap"><Icon name="zap" size={10} /> 0.42s</span>
          </div>
          <div className="text-[12px]" style={{ color: 'var(--text-2)' }}>7 of 9 carriers responded · prices in USD · FOB basis · tariff valid Jun 03 – Jul 17</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button className="btn btn-ghost"><Icon name="columns-3" size={13} /> Columns</button>
          <button className="btn btn-ghost"><Icon name="sliders-horizontal" size={13} /> Filter</button>
          <button className="btn"><Icon name="download" size={13} /> Export</button>
          <button className="btn btn-primary"><Icon name="file-text" size={13} /> Quote selected</button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: 28 }}><input type="checkbox" className="accent-blue-500" /></th>
              <th>Carrier</th>
              <th className="text-right">Ocean</th>
              <th>BAF</th>
              <th>CAF</th>
              <th>THC</th>
              <th>Doc</th>
              <th className="text-right">Landed</th>
              <th>Transit</th>
              <th>Free Days</th>
              <th>Validity</th>
              <th>Frequency</th>
              <th>Reliability</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sortedByTotal.map((c) => {
              const isAI = c.badge === 'ai';
              const isBest = c.total === bestPriceTotal;
              const isFastest = c.transit === fastest;
              return (
                <tr key={c.code} className={isAI ? 'recommended' : ''}>
                  <td><input type="checkbox" className="accent-blue-500" defaultChecked={isAI} /></td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <CarrierMark name={c.name} size={26} />
                      <div className="min-w-0">
                        <div className="font-semibold text-[12.5px] flex items-center gap-1.5">
                          {c.name}
                          {isAI && <span className="chip chip-blue" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="sparkles" size={9} /> AI Pick</span>}
                          {isBest && !isAI && <span className="chip chip-orange" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="tag" size={9} /> Best price</span>}
                          {isFastest && !isAI && <span className="chip chip-amber" style={{ fontSize: 9, padding: '1px 6px' }}><Icon name="rocket" size={9} /> Fastest</span>}
                        </div>
                        <div className="tag" style={{ fontSize: 9 }}>SCAC {c.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="num text-right font-semibold">${c.ocean.toLocaleString()}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>${c.baf}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>${c.caf}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>${c.thc}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>${c.doc}</td>
                  <td className="num text-right font-bold" style={{ color: isAI ? 'var(--blue-bright)' : 'var(--text)' }}>${c.total.toLocaleString()}</td>
                  <td className="num">{c.transit}d</td>
                  <td className="num">{c.free}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>{c.validity}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>{c.freq}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="rel-bar"><span style={{ width: c.rel + '%' }} /></div>
                      <span className="num text-[11px]" style={{ color: 'var(--text-2)' }}>{c.rel}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="btn btn-ghost" style={{ padding: '6px 8px' }}><Icon name="bookmark" size={13} /></button>
                      <button className="btn" style={{ padding: '6px 10px', fontSize: 11 }}>Quote</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 flex items-center justify-between text-[11.5px]" style={{ color: 'var(--text-3)', borderTop: '1px solid var(--border)' }}>
        <span>Showing 7 of 9 carriers · 2 not responding (HMM, Zenith)</span>
        <span className="font-mono">Updated 09:14:18 GMT · streams refresh every 60s</span>
      </div>
    </div>
  );
}
