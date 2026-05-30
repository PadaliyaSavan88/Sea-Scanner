import Icon from '@/components/ui/Icon';

const docs = [
  { name: 'MSC_FAK_NhavaSheva_JebelAli_Q2.pdf',  size: '412 KB', status: 'extracted', conf: 99.4, charges: 12, lanes: 6, time: '2m ago' },
  { name: 'CMA_Indian_Sub_Tariff_2026.xlsx',      size: '1.1 MB', status: 'parsing',   conf: 87.2, charges: 0,  lanes: 0, time: 'live' },
  { name: 'Hapag_THC_Schedule_Apr.pdf',           size: '186 KB', status: 'extracted', conf: 96.8, charges: 8,  lanes: 4, time: '14m ago' },
  { name: 'Maersk_BAF_June_Adj.pdf',              size: '94 KB',  status: 'review',    conf: 78.1, charges: 5,  lanes: 3, time: '1h ago' },
];

export default function TariffUpload() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="tag mb-1">TARIFF MANAGEMENT</div>
          <div className="text-[16px] font-bold">AI extraction queue</div>
        </div>
        <button className="btn btn-primary"><Icon name="upload" size={13} /> Upload tariff</button>
      </div>

      {/* Dropzone */}
      <div className="rounded-xl p-4 mb-3 text-center" style={{ border: '1.5px dashed var(--border-strong)', background: 'color-mix(in oklab, var(--card-2) 70%, transparent)' }}>
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <div className="w-9 h-9 rounded-lg grid place-items-center" style={{ background: 'color-mix(in oklab, var(--blue) 14%, transparent)', color: 'var(--blue-bright)' }}>
            <Icon name="upload-cloud" size={18} />
          </div>
        </div>
        <div className="text-[12.5px] font-semibold">Drag tariff PDFs or Excel files</div>
        <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>OCR · table extraction · surcharge mapping · auto-version</div>
      </div>

      <div className="space-y-2">
        {docs.map((d) => {
          const tone = d.status === 'extracted' ? 'green' : d.status === 'parsing' ? 'blue' : 'amber';
          return (
            <div key={d.name} className="rounded-lg p-3 flex items-center gap-3" style={{ background: 'var(--card-2)', border: '1px solid var(--border)' }}>
              <div className="w-8 h-8 rounded-md grid place-items-center" style={{ background: 'color-mix(in oklab, var(--text) 6%, transparent)', color: 'var(--text-2)' }}>
                <Icon name={d.name.endsWith('.pdf') ? 'file-text' : 'sheet'} size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] font-semibold truncate">{d.name}</div>
                <div className="text-[10.5px] flex items-center gap-2" style={{ color: 'var(--text-3)' }}>
                  <span>{d.size}</span>
                  <span>·</span>
                  <span>{d.time}</span>
                  {d.charges > 0 && <><span>·</span><span>{d.charges} charges · {d.lanes} lanes</span></>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-20 text-right">
                  <div className="text-[10.5px] font-mono mb-0.5" style={{ color: 'var(--text-3)' }}>{d.conf.toFixed(1)}%</div>
                  <div className="h-1 rounded-full" style={{ background: 'var(--border)' }}>
                    <div className="h-full rounded-full" style={{ width: d.conf + '%', background: tone === 'green' ? 'var(--green)' : tone === 'blue' ? 'var(--blue)' : 'var(--amber)' }} />
                  </div>
                </div>
                <span className={'chip chip-' + tone} style={{ fontSize: 10 }}>
                  {d.status === 'parsing' && <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />}
                  {d.status.toUpperCase()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
