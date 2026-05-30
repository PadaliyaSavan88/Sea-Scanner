import Icon from './Icon';

export default function Trend({ value, suffix = '%', invert = false }) {
  const positive = invert ? value < 0 : value > 0;
  const color = positive ? 'var(--green)' : 'var(--red)';
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold font-mono" style={{ color }}>
      <Icon name={value > 0 ? 'trending-up' : 'trending-down'} size={12} />
      {value > 0 ? '+' : ''}{value.toFixed(1)}{suffix}
    </span>
  );
}
