export default function BarChart({ data, height = 160, color = 'var(--blue)', labelKey = 'label', valueKey = 'value' }) {
  const max = Math.max(...data.map((d) => d[valueKey])) * 1.1;
  return (
    <div className="w-full pt-5">
      <div className="flex items-end gap-2.5 px-1" style={{ height }}>
        {data.map((d, i) => {
          const h = Math.max(2, (d[valueKey] / max) * (height - 24));
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group min-w-0 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-mono opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none" style={{ color: 'var(--text-2)' }}>
                {typeof d[valueKey] === 'number' ? d[valueKey].toLocaleString() : d[valueKey]}
              </div>
              <div className="w-full relative bar-rise" style={{ animationDelay: `${i * 50}ms`, height: h }}>
                <div className="absolute inset-x-0 bottom-0 rounded-t-md" style={{ height: h, background: `linear-gradient(180deg, ${color}, color-mix(in oklab, ${color} 40%, transparent))`, boxShadow: `0 0 16px -4px ${color}` }} />
              </div>
              <div className="text-[10.5px] truncate w-full text-center" style={{ color: 'var(--text-3)' }}>{d[labelKey]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
