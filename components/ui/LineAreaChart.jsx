export default function LineAreaChart({ series, width = 640, height = 220, xLabels = [], yTicks = 4 }) {
  const padL = 48, padR = 16, padT = 18, padB = 30;
  const W = width - padL - padR;
  const H = height - padT - padB;
  const allVals = series.flatMap((s) => s.data);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  // Add 8% headroom so peaks never touch the top edge
  const pad = (rawMax - rawMin) * 0.08 || 1;
  const min = Math.floor((rawMin - pad) / 100) * 100;
  const max = Math.ceil((rawMax + pad) / 100) * 100;
  const range = max - min || 1;
  const xs = series[0].data.length;
  const sx = (i) => padL + (i / (xs - 1)) * W;
  const sy = (v) => padT + H - ((v - min) / range) * H;

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible block">
      <defs>
        {series.map((s, i) => (
          <linearGradient id={`la${i}`} key={i} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={s.color} stopOpacity="0" />
          </linearGradient>
        ))}
        <clipPath id="laneClip">
          <rect x={padL} y={padT} width={W} height={H} />
        </clipPath>
      </defs>
      {/* Y grid */}
      {Array.from({ length: yTicks + 1 }).map((_, i) => {
        const y = padT + (i / yTicks) * H;
        const val = max - (i / yTicks) * range;
        return (
          <g key={i}>
            <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="var(--grid-line)" />
            <text x={padL - 8} y={y + 3} textAnchor="end" className="font-mono" fontSize="10" fill="var(--text-3)">${val.toLocaleString()}</text>
          </g>
        );
      })}
      {/* X labels */}
      {xLabels.map((lb, i) => (
        <text key={i} x={sx(i)} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--text-3)">{lb}</text>
      ))}
      {/* Series */}
      {series.map((s, idx) => {
        const path = s.data.map((v, i) => (i === 0 ? 'M' : 'L') + sx(i).toFixed(1) + ',' + sy(v).toFixed(1)).join(' ');
        const area = path + ` L${sx(xs - 1)},${padT + H} L${sx(0)},${padT + H} Z`;
        return (
          <g key={idx} clipPath="url(#laneClip)">
            <path d={area} fill={`url(#la${idx})`} />
            <path d={path} fill="none" stroke={s.color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
            {s.data.map((v, i) => (
              <circle key={i} cx={sx(i)} cy={sy(v)} r="1.7" fill={s.color} opacity="0.7" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
