'use client';

import Icon from '@/components/ui/Icon';
import Field from '@/components/ui/Field';
import FauxSelect from '@/components/ui/FauxSelect';

export default function PEQuoteDrawer({ carrier, onClose }) {
  if (!carrier) return null;
  const subtotal = carrier.ocean + carrier.baf + carrier.caf + carrier.thc + carrier.doc + carrier.isps;
  const margin = 14;
  const total = Math.round(subtotal * (1 + margin / 100));

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 backdrop-blur-sm" style={{ background: 'rgba(8,10,18,0.45)' }} onClick={onClose} />
      <div className="w-[460px] max-w-full flex flex-col" style={{ background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', boxShadow: '-20px 0 50px -20px rgba(0,0,0,0.4)' }}>
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="tag">QUOTE PREVIEW</div>
            <button onClick={onClose} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="x" size={14} /></button>
          </div>
          <div className="text-[18px] font-bold">Generate quote · {carrier.name}</div>
          <div className="text-[12px]" style={{ color: 'var(--text-2)' }}>INNSA → AEJEA · 1×40HQ · {carrier.route}</div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <Field label="Customer" icon="user">
            <FauxSelect value="Cardinal Apparel Co." hint="Approved · NET 30" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Validity">
              <FauxSelect value="14 days" />
            </Field>
            <Field label="Language">
              <FauxSelect value="English" />
            </Field>
          </div>

          {/* Editable charges */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>Charges</div>
            <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
              {[
                ['Ocean Freight', carrier.ocean],
                ['BAF', carrier.baf],
                ['CAF', carrier.caf],
                ['THC', carrier.thc],
                ['Documentation', carrier.doc],
                ['ISPS', carrier.isps],
              ].map(([k, v], i, arr) => (
                <div key={k} className="flex items-center px-3 py-2 text-[12px]" style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span className="flex-1" style={{ color: 'var(--text-2)' }}>{k}</span>
                  <span className="font-mono font-semibold">${v.toLocaleString()}</span>
                  <button className="ml-2 btn btn-ghost" style={{ padding: 4 }}><Icon name="pencil" size={11} /></button>
                </div>
              ))}
              <div className="flex items-center px-3 py-2 text-[12px]" style={{ borderTop: '1px solid var(--border)', background: 'var(--card-2)' }}>
                <span className="flex-1 font-semibold">Subtotal</span>
                <span className="font-mono font-bold">${subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Margin */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Margin</span>
              <span className="font-mono text-[12px] font-bold">{margin}% · +${(total - subtotal).toLocaleString()}</span>
            </div>
            <input type="range" min="0" max="40" defaultValue={margin} className="w-full accent-blue-500" />
            <div className="text-[10.5px] flex justify-between mt-1 font-mono" style={{ color: 'var(--text-3)' }}>
              <span>0%</span><span>20%</span><span>40%</span>
            </div>
          </div>

          {/* Total */}
          <div className="rounded-xl p-4" style={{ background: 'linear-gradient(135deg, color-mix(in oklab, var(--blue) 18%, transparent), color-mix(in oklab, var(--blue) 4%, transparent))', border: '1px solid color-mix(in oklab, var(--blue) 30%, transparent)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--blue-bright)' }}>Total Landed Cost</div>
                <div className="text-[11px]" style={{ color: 'var(--text-2)' }}>Quote Q-24882 · expires Jun 17</div>
              </div>
              <div className="text-right">
                <div className="text-[26px] font-extrabold font-mono">${total.toLocaleString()}</div>
                <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>per 40HQ · FOB</div>
              </div>
            </div>
          </div>

          {/* AI summary */}
          <div className="rounded-lg p-3 flex gap-2.5" style={{ background: 'color-mix(in oklab, var(--amber) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--amber) 30%, transparent)' }}>
            <Icon name="sparkles" size={14} style={{ color: 'var(--amber)' }} />
            <div className="text-[11.5px] leading-snug" style={{ color: 'var(--text-2)' }}>
              <span className="font-semibold" style={{ color: 'var(--text)' }}>AI summary: </span>
              This quote is 4% below market average. {carrier.name} has 92% on-time on this lane. Customer accepted similar pricing in Mar.
            </div>
          </div>
        </div>

        <div className="p-4 border-t flex items-center gap-2 flex-wrap" style={{ borderColor: 'var(--border)' }}>
          <button className="btn"><Icon name="file-down" size={13} /> PDF</button>
          <button className="btn"><Icon name="mail" size={13} /> Email</button>
          <button className="btn"><Icon name="message-circle" size={13} /> WhatsApp</button>
          <button className="ml-auto btn btn-primary"><Icon name="send" size={13} /> Send quote</button>
        </div>
      </div>
    </div>
  );
}
