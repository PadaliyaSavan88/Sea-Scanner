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

export default function KpiRow({ stats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3 mb-5">
      <KpiCard label="Clients"             value={stats?.clients      ?? '—'} icon="building"      color="blue"   spark={sp(1, 16, 40, 14)} hint="CRM clients" />
      <KpiCard label="Leads"               value={stats?.leads        ?? '—'} icon="target"        color="orange" spark={sp(2, 16, 60, 8)}  hint="shipment inquiries" />
      <KpiCard label="Open RFQs"           value={stats?.openRfqs     ?? '—'} icon="file-text"     color="green"  spark={sp(3, 16, 50, 18)} hint="awaiting bids" />
      <KpiCard label="Total Bids"          value={stats?.totalBids    ?? '—'} icon="send"          color="blue"   spark={sp(4, 16, 30, 14)} hint="across all RFQs" />
      <KpiCard label="Carriers"            value={stats?.carriers     ?? '—'} icon="ship"          color="blue"   spark={sp(5, 16, 60, 8)}  hint="shipping lines" />
      <KpiCard label="Carrier Agents"      value={stats?.carrierAgents ?? '—'} icon="users"        color="amber"  spark={sp(6, 16, 45, 20)} hint="contacts" />
      <KpiCard label="Avg Quote TAT" value={3.8} suffix="m" decimals={1} trend={-22.7} icon="timer" color="green" spark={sp(7, 16, 70, 20).map(v => 100 - v)} hint="from 4.9m baseline" />
    </div>
  );
}
