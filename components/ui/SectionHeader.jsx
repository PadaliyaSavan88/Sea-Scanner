export default function SectionHeader({ eyebrow, title, sub, actions }) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        {eyebrow && <div className="tag mb-1.5">{eyebrow}</div>}
        <div className="text-[18px] font-bold tracking-tight" style={{ color: 'var(--text)' }}>{title}</div>
        {sub && <div className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-2)' }}>{sub}</div>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
