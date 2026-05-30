'use client';

export default function Tabs({ items, value, onChange }) {
  return (
    <div className="flex gap-5 border-b" style={{ borderColor: 'var(--border)' }}>
      {items.map((it) => (
        <div
          key={it}
          className={'tab ' + (it === value ? 'active' : '')}
          onClick={() => onChange(it)}
        >
          {it}
        </div>
      ))}
    </div>
  );
}
