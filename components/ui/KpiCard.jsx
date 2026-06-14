import Icon from './Icon';
import Counter from './Counter';
import Sparkline from './Sparkline';
import Trend from './Trend';

export default function KpiCard({ label, value, prefix, suffix, decimals = 0, trend, spark, color = 'blue', icon, hint }) {
  const colorVar = color === 'orange' ? 'var(--orange)' : color === 'amber' ? 'var(--amber)' : color === 'green' ? 'var(--green)' : 'var(--blue)';
  return (
    <div className="card hover-glow p-4 relative overflow-hidden min-w-0">
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full pointer-events-none" style={{ background: `radial-gradient(circle, ${colorVar}22, transparent 70%)` }} />
      <div className="flex items-start justify-between gap-2 mb-3 relative">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in oklab, ${colorVar} 14%, transparent)`, border: `1px solid color-mix(in oklab, ${colorVar} 30%, transparent)`, color: colorVar }}>
            <Icon name={icon} size={14} />
          </div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider truncate" style={{ color: 'var(--text-2)' }}>{label}</div>
        </div>
        {trend !== undefined && <div className="shrink-0"><Trend value={trend} /></div>}
      </div>
      <div className="flex items-end justify-between gap-2 relative">
        <div className="min-w-0">
          <div className="text-[24px] font-bold tracking-tight leading-none whitespace-nowrap">
            {typeof value === 'number'
              ? <Counter to={value} prefix={prefix} suffix={suffix} decimals={decimals} />
              : <span className="font-mono tabular-nums">{value}</span>}
          </div>
          {hint && <div className="text-[10.5px] mt-1.5 truncate" style={{ color: 'var(--text-3)' }}>{hint}</div>}
        </div>
        <div className="opacity-90 shrink-0">
          <Sparkline data={spark} color={colorVar} width={70} height={28} />
        </div>
      </div>
    </div>
  );
}
