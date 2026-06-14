'use client';

import { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/Icon';
import { downloadQuotePDF } from '@/lib/quotePdf';

const VALIDITY_OPTIONS = [7, 14, 30];

export default function PEQuoteDrawer({ carrier, search, onClose, onSaved }) {
  const [clients,      setClients]      = useState([]);
  const [clientId,     setClientId]     = useState('');
  const [margin,       setMargin]       = useState(14);
  const [validityDays, setValidityDays] = useState(14);
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(null);  // the saved quotation object
  const [error,        setError]        = useState(null);

  useEffect(() => {
    fetch('/api/clients')
      .then((r) => r.json())
      .then((d) => setClients(d.clients || []))
      .catch(() => {});
  }, []);

  // Reset state when a new carrier is selected
  useEffect(() => {
    if (carrier) {
      setMargin(14);
      setValidityDays(14);
      setClientId('');
      setSaved(null);
      setError(null);
    }
  }, [carrier]);

  if (!carrier) return null;

  const ocean    = carrier.ocean   || 0;
  const baf      = carrier.baf     || 0;
  const caf      = carrier.caf     || 0;
  const thc      = carrier.thc     || 0;
  const doc      = carrier.doc     || 0;
  const isps     = carrier.isps    || 0;
  const subtotal = ocean + baf + caf + thc + doc + isps;
  const total    = Math.round(subtotal * (1 + margin / 100));

  const builtPayload = () => ({
    clientId,
    origin:        search?.origin?.code || '',
    destination:   search?.destination?.code || '',
    containerType: search?.container || carrier.containerType || '40HQ',
    incoterms:     search?.incoterm  || 'FOB',
    carrierName:   carrier.name,
    ocean, baf, caf, thc, doc, isps,
    subtotal,
    margin,
    total,
    currency: 'USD',
    validityDays,
  });

  async function handleSave() {
    if (!clientId) { setError('Please select a client before saving.'); return; }
    setSaving(true); setError(null);
    try {
      const res  = await fetch('/api/quotations', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(builtPayload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save quotation.');
      setSaved(data.quotation);
      if (onSaved) onSaved(data.quotation);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleDownload() {
    const client = clients.find((c) => c.id === clientId);
    const qt = saved || {
      ...builtPayload(),
      quoteNumber: 'PREVIEW',
      validUntil:  new Date(Date.now() + validityDays * 86400000).toISOString(),
      client:      client ? { name: client.name } : null,
    };
    downloadQuotePDF(qt);
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 backdrop-blur-sm" style={{ background: 'rgba(8,10,18,0.45)' }} onClick={onClose} />
      <div className="w-[460px] max-w-full flex flex-col" style={{ background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)' }}>
        {/* Header */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="tag">QUOTE PREVIEW</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="x" size={14} /></button>
          </div>
          <div className="text-[18px] font-bold">Generate quote · {carrier.name}</div>
          <div className="text-[12px]" style={{ color: 'var(--text-2)' }}>
            {search?.origin?.code || '—'} → {search?.destination?.code || '—'} · 1×{search?.container || '40HQ'} · {carrier.route || carrier.etd || '—'}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Customer */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Customer *</div>
            <select
              className="input w-full"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              style={{ fontSize: 13 }}>
              <option value="">Select client…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Validity */}
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Validity</div>
              <div className="flex gap-1">
                {VALIDITY_OPTIONS.map((d) => (
                  <button key={d} onClick={() => setValidityDays(d)}
                    className="btn btn-ghost flex-1"
                    style={{ padding: '5px 0', fontSize: 11,
                      background: validityDays === d ? 'color-mix(in oklab, var(--blue) 12%, transparent)' : undefined,
                      color:      validityDays === d ? 'var(--blue)' : undefined,
                      border:     validityDays === d ? '1px solid color-mix(in oklab, var(--blue) 30%, transparent)' : undefined }}>
                    {d}d
                  </button>
                ))}
              </div>
            </div>
            {/* Currency */}
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Currency</div>
              <div className="input flex items-center text-[13px] font-semibold" style={{ height: 36 }}>USD</div>
            </div>
          </div>

          {/* Charges */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Charges</div>
            <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
              {[
                ['Ocean Freight', ocean],
                ['BAF', baf],
                ['CAF', caf],
                ['THC', thc],
                ['Documentation', doc],
                ['ISPS', isps],
              ].map(([k, v], i, arr) => (
                <div key={k} className="flex items-center px-3 py-2 text-[12px]"
                  style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span className="flex-1" style={{ color: 'var(--text-2)' }}>{k}</span>
                  <span className="font-mono font-semibold">${Number(v).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex items-center px-3 py-2 text-[12px]" style={{ borderTop: '1px solid var(--border)', background: 'var(--card-2)' }}>
                <span className="flex-1 font-semibold">Subtotal</span>
                <span className="font-mono font-bold">${subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Margin slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Margin</span>
              <span className="font-mono text-[12px] font-bold">{margin}% · +${(total - subtotal).toLocaleString()}</span>
            </div>
            <input type="range" min="0" max="40" value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="w-full accent-blue-500" />
            <div className="text-[10.5px] flex justify-between mt-1 font-mono" style={{ color: 'var(--text-3)' }}>
              <span>0%</span><span>20%</span><span>40%</span>
            </div>
          </div>

          {/* Total */}
          <div className="rounded-xl p-4" style={{ background: 'linear-gradient(135deg, color-mix(in oklab, var(--blue) 18%, transparent), color-mix(in oklab, var(--blue) 4%, transparent))', border: '1px solid color-mix(in oklab, var(--blue) 30%, transparent)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--blue-bright)' }}>Total Landed Cost</div>
                {saved
                  ? <div className="text-[11px]" style={{ color: 'var(--green)' }}>Saved · {saved.quoteNumber}</div>
                  : <div className="text-[11px]" style={{ color: 'var(--text-2)' }}>Validity: {validityDays} days</div>}
              </div>
              <div className="text-right">
                <div className="text-[26px] font-extrabold font-mono">${total.toLocaleString()}</div>
                <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>per {search?.container || '40HQ'} · {search?.incoterm || 'FOB'}</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg px-3 py-2 text-[12px]"
              style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
              {error}
            </div>
          )}

          {saved && (
            <div className="rounded-lg px-3 py-2 text-[12px] flex items-center gap-2"
              style={{ background: 'color-mix(in oklab, var(--green) 10%, transparent)', color: 'var(--green)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
              <Icon name="check-circle" size={14} />
              Saved as <strong>{saved.quoteNumber}</strong> · view it in Quotations
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t flex items-center gap-2 flex-wrap" style={{ borderColor: 'var(--border)' }}>
          <button onClick={handleDownload} className="btn" style={{ padding: '7px 14px', fontSize: 12 }}>
            <Icon name="file-down" size={13} /> Download PDF
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !!saved}
            className="ml-auto btn btn-primary"
            style={{ padding: '7px 16px', fontSize: 12 }}>
            {saving ? 'Saving…' : saved ? <><Icon name="check" size={13} /> Saved</> : <><Icon name="save" size={13} /> Save Quote</>}
          </button>
        </div>
      </div>
    </div>
  );
}
