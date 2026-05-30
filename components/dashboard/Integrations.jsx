import Icon from '@/components/ui/Icon';
import CarrierMark from '@/components/ui/CarrierMark';

const carriers = [
  { c: 'PCL', n: 'Pacific Crest Lines', status: 'live',    lat: 84 },
  { c: 'TML', n: 'Trident Maritime',    status: 'live',    lat: 112 },
  { c: 'ASL', n: 'Aurora Shipping',     status: 'live',    lat: 96 },
  { c: 'BLF', n: 'Bluefin Freight',     status: 'live',    lat: 140 },
  { c: 'NPS', n: 'Neptune Ocean',       status: 'live',    lat: 174 },
  { c: 'CAS', n: 'Cascadia Container',  status: 'syncing', lat: 220 },
  { c: 'OBL', n: 'Obelisk Liner',       status: 'live',    lat: 108 },
  { c: 'MRD', n: 'Meridian Lines',      status: 'live',    lat: 92 },
  { c: 'ZNT', n: 'Zenith Logistics',    status: 'offline', lat: null },
];

export default function Integrations() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="tag mb-1">CARRIER API INTEGRATIONS</div>
          <div className="text-[16px] font-bold">9 connected lines</div>
        </div>
        <button className="btn"><Icon name="plus" size={13} /> Connect line</button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {carriers.map((c) => {
          const tone = c.status === 'live' ? 'green' : c.status === 'syncing' ? 'blue' : 'red';
          return (
            <div key={c.c} className="rounded-lg p-3 flex items-center gap-2.5" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              <CarrierMark name={c.n} size={28} />
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-semibold truncate">{c.n}</div>
                <div className="text-[10px] font-mono" style={{ color: 'var(--text-3)' }}>
                  {c.lat ? `${c.lat}ms · REST v2` : 'no heartbeat'}
                </div>
              </div>
              <span className={'chip chip-' + tone} style={{ fontSize: 9, padding: '1px 5px' }}>
                {c.status === 'live' && <span className="pulse-dot" style={{ width: 4, height: 4 }} />}
                {c.status === 'syncing' && <span className="pulse-dot" style={{ width: 4, height: 4, background: 'var(--blue)' }} />}
                {c.status.toUpperCase()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
