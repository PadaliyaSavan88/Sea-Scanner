'use client';

import { useMemo } from 'react';
import Icon from '@/components/ui/Icon';

// Approximate equirectangular [lng, lat] → [x, y] in 0..100 coords
const proj = ([lng, lat]) => [((lng + 180) / 360) * 100, ((90 - lat) / 180) * 100];

const ports = [
  { name: 'Nhava Sheva', code: 'INNSA', coord: [72.95, 18.94] },
  { name: 'Mundra',      code: 'INMUN', coord: [69.72, 22.83] },
  { name: 'Chennai',     code: 'INMAA', coord: [80.27, 13.08] },
  { name: 'Pipavav',     code: 'INPAV', coord: [71.51, 20.91] },
  { name: 'Jebel Ali',   code: 'AEJEA', coord: [55.06, 24.98] },
  { name: 'Rotterdam',   code: 'NLRTM', coord: [4.13,  51.95] },
  { name: 'Singapore',   code: 'SGSIN', coord: [103.84, 1.29] },
  { name: 'New York',    code: 'USNYC', coord: [-74.04, 40.71] },
  { name: 'Shanghai',    code: 'CNSHA', coord: [121.47, 31.23] },
  { name: 'Hamburg',     code: 'DEHAM', coord: [9.99, 53.55] },
  { name: 'Santos',      code: 'BRSSZ', coord: [-46.33, -23.96] },
  { name: 'Durban',      code: 'ZADUR', coord: [31.01, -29.86] },
];

const routes = [
  { from: 'INNSA', to: 'AEJEA', color: 'var(--blue)',   weight: 3, status: 'hot' },
  { from: 'INMUN', to: 'NLRTM', color: 'var(--orange)', weight: 3 },
  { from: 'INMAA', to: 'SGSIN', color: 'var(--amber)',  weight: 2 },
  { from: 'INPAV', to: 'USNYC', color: 'var(--blue)',   weight: 2 },
  { from: 'CNSHA', to: 'DEHAM', color: 'var(--blue)',   weight: 2.5 },
  { from: 'BRSSZ', to: 'ZADUR', color: 'var(--orange)', weight: 1.5 },
  { from: 'SGSIN', to: 'NLRTM', color: 'var(--blue)',   weight: 2 },
];

export default function TradeMap() {
  const byCode = Object.fromEntries(ports.map((p) => [p.code, p]));

  const dotGrid = useMemo(() => {
    const cells = [];
    for (let y = 5; y < 95; y += 3) {
      for (let x = 2; x < 98; x += 2.2) {
        const onLand =
          (x > 48 && x < 88 && y > 12 && y < 36 && Math.sin(x * 0.3 + y * 0.4) > -0.2) ||
          (x > 45 && x < 58 && y > 18 && y < 32) ||
          (x > 47 && x < 60 && y > 32 && y < 65 && Math.cos(x * 0.4 + y * 0.3) > -0.3) ||
          (x > 13 && x < 32 && y > 18 && y < 42 && Math.sin(x * 0.3 + y * 0.2) > -0.4) ||
          (x > 26 && x < 36 && y > 42 && y < 70) ||
          (x > 78 && x < 90 && y > 55 && y < 66) ||
          (x > 70 && x < 85 && y > 38 && y < 52);
        if (onLand) cells.push([x, y]);
      }
    }
    return cells;
  }, []);

  return (
    <div className="card p-5 relative overflow-hidden" style={{ minHeight: 420 }}>
      <div className="flex items-start justify-between mb-3 relative z-10">
        <div>
          <div className="tag mb-1">GLOBAL FREIGHT MAP</div>
          <div className="text-[16px] font-bold">Live trade lane intelligence</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip chip-blue"><span className="pulse-dot" style={{ background: 'var(--blue)', width: 6, height: 6 }} /> 12 vessels in transit</span>
          <span className="chip chip-orange">3 rate hot zones</span>
        </div>
      </div>

      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="w-full" style={{ height: 340 }}>
        <defs>
          <radialGradient id="oceanGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="rgba(74,130,217,0.10)" />
            <stop offset="100%" stopColor="rgba(74,130,217,0)" />
          </radialGradient>
          <linearGradient id="laneBlue" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.1" />
            <stop offset="50%" stopColor="var(--blue)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--blue)" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="60" fill="url(#oceanGlow)" />

        {dotGrid.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y * 60 / 100} r="0.22" fill="var(--text)" opacity="0.18" />
        ))}

        {[15, 30, 45].map((y) => (
          <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="var(--grid-line)" strokeDasharray="0.5 1" />
        ))}

        {routes.map((r, i) => {
          const a = proj(byCode[r.from].coord);
          const b = proj(byCode[r.to].coord);
          const cx = (a[0] + b[0]) / 2;
          const cy = Math.min(a[1], b[1]) - 8;
          const path = `M ${a[0]} ${a[1] * 60 / 100} Q ${cx} ${cy * 60 / 100} ${b[0]} ${b[1] * 60 / 100}`;
          return (
            <g key={i}>
              <path d={path} fill="none" stroke={r.color} strokeOpacity="0.18" strokeWidth={r.weight * 0.45} />
              <path d={path} fill="none" stroke={r.color} strokeWidth={r.weight * 0.18} className="route-line" />
            </g>
          );
        })}

        {ports.map((p) => {
          const [x, y] = proj(p.coord);
          const py = y * 60 / 100;
          return (
            <g key={p.code}>
              <circle cx={x} cy={py} r="1.6" fill="var(--blue)" opacity="0.18" className="map-ping" style={{ transformOrigin: `${x}px ${py}px` }} />
              <circle cx={x} cy={py} r="0.6" fill="var(--blue-bright)" />
              <text x={x + 1.2} y={py + 0.4} fontSize="1.6" fill="var(--text-2)" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{p.code}</text>
            </g>
          );
        })}
      </svg>

      <div className="absolute bottom-4 left-5 flex items-center gap-2 text-[10.5px]" style={{ color: 'var(--text-3)' }}>
        <span className="font-mono uppercase tracking-widest">Rate pressure</span>
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm" style={{ background: 'var(--blue)' }} />
          <span>Soft</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm" style={{ background: 'var(--amber)' }} />
          <span>Watch</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm" style={{ background: 'var(--orange)' }} />
          <span>Hot</span>
        </div>
      </div>
    </div>
  );
}
