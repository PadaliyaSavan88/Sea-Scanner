'use client';

import Icon from './Icon';

export default function FauxSelect({ icon, value, hint, onClick }) {
  return (
    <button onClick={onClick} className="input w-full text-left flex items-center justify-between gap-3 group" type="button">
      <span className="flex items-center gap-2 min-w-0">
        {icon && <span style={{ color: 'var(--text-3)' }}><Icon name={icon} size={14} /></span>}
        <span className="truncate">{value}</span>
      </span>
      <span className="flex items-center gap-2 shrink-0">
        {hint && <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>{hint}</span>}
        <Icon name="chevrons-up-down" size={14} className="opacity-60" />
      </span>
    </button>
  );
}
