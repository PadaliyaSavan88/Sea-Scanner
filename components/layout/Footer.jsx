export default function Footer() {
  return (
    <footer className="flex items-center justify-between py-4 mt-2 text-[11px] flex-wrap gap-2" style={{ color: 'var(--text-3)' }}>
      <div className="flex items-center gap-3">
        <div className="brand-mark" style={{ width: 18, height: 18, borderRadius: 6 }} />
        <span>Susea Pricing OS · build 3.2.0 · region: SG-1</span>
      </div>
      <div className="flex items-center gap-3 font-mono">
        <span>p50 84ms</span>
        <span>p95 312ms</span>
        <span className="flex items-center gap-1.5">
          <span className="pulse-dot" style={{ width: 5, height: 5 }} /> live
        </span>
      </div>
    </footer>
  );
}
