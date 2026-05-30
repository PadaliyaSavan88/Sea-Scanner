import KpiCard from '@/components/ui/KpiCard';

// Seeded sparkline generator
function sp(seed, n = 14, base = 50, jitter = 18) {
  const out = [];
  let v = base;
  for (let i = 0; i < n; i++) {
    const r = Math.sin(seed + i * 1.31) * jitter + Math.cos(seed + i * 2.07) * (jitter / 2);
    v = Math.max(5, v + r * 0.4 + (i / n) * 6);
    out.push(v);
  }
  return out;
}

export default function KpiRow() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3 mb-5">
      <KpiCard label="Total Quotations"    value={2847}  trend={12.4}  icon="file-text"     color="blue"   spark={sp(1, 16, 40, 14)}                         hint="vs 2,533 last month" />
      <KpiCard label="Active Carrier Rates" value={18432} trend={4.1}   icon="ship"          color="blue"   spark={sp(2, 16, 60, 8)}                          hint="across 41 carriers" />
      <KpiCard label="Avg Quote TAT"        value={3.8}   suffix="m" decimals={1} trend={-22.7} icon="timer" color="green" spark={sp(7, 16, 70, 20).map(v => 100 - v)} hint="from 4.9m baseline" />
      <KpiCard label="Monthly TEUs"         value={48210} trend={8.9}   icon="container"     color="orange" spark={sp(4, 16, 30, 18)}                          hint="forecast 52,400" />
      <KpiCard label="Hours Saved"          value={1284}  trend={31.2}  icon="zap"           color="amber"  spark={sp(5, 16, 25, 24)}                          hint="ops team · 30d" />
      <KpiCard label="Spot Rate Requests"   value={167}   trend={-3.4}  icon="radar"         color="blue"   spark={sp(6, 16, 50, 18)}                          hint="last 24 hours" />
      <KpiCard label="AI Extraction Acc."   value={99.2}  suffix="%" decimals={1} trend={0.6} icon="brain-circuit" color="green" spark={sp(8, 16, 70, 4)}  hint="14,892 docs · 30d" />
    </div>
  );
}
