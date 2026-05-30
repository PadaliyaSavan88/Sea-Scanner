import Icon from '@/components/ui/Icon';

const items = [
  { icon: 'rocket',       tone: 'amber',  t: <><b>Aurora</b> offers fastest transit — <b>+5% premium</b> for 2 days saved.</> },
  { icon: 'tag',          tone: 'orange', t: <><b>Trident</b> currently the cheapest landed cost — <b>$1,984</b> total.</> },
  { icon: 'trending-up',  tone: 'blue',   t: <>Rates to Gulf expected to <b>rise 3–5%</b> next week — book by Friday.</> },
];

export default function PEAIStrip() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
      {items.map((it, i) => (
        <div key={i} className="card p-3 flex items-start gap-2.5">
          <div className={'w-7 h-7 rounded-md grid place-items-center shrink-0 chip chip-' + it.tone} style={{ padding: 0 }}>
            <Icon name={it.icon} size={13} />
          </div>
          <div className="text-[12px] leading-snug" style={{ color: 'var(--text-2)' }}>{it.t}</div>
        </div>
      ))}
    </div>
  );
}
