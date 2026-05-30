import Icon from './Icon';

export default function Field({ label, children, icon, suffix }) {
  return (
    <label className="block">
      <div className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>{label}</div>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }}>
            <Icon name={icon} size={14} />
          </span>
        )}
        <div style={{ paddingLeft: icon ? 28 : 0 }} className={icon ? '[&>input]:!pl-9 [&>select]:!pl-9' : ''}>
          {children}
        </div>
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px]" style={{ color: 'var(--text-3)' }}>
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}
