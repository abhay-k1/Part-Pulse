export function BrandMark({ size = 36, inverted = false }) {
  const bg = inverted ? '#12141C' : '#FFD100';
  const fg = inverted ? '#FFD100' : '#12141C';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="13" fill={bg} />
      <g fill="none" stroke={fg} strokeWidth="3.4" strokeLinecap="round">
        <path d="M14 25A9 9 0 0 1 23 34" />
        <path d="M14 16A18 18 0 0 1 32 34" />
        <path d="M14 8A26 26 0 0 1 40 34" />
      </g>
      <circle cx="14" cy="34" r="4.2" fill={fg} />
    </svg>
  );
}

export function Brand({ size = 36, inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size={size} inverted={inverted} />
      <span className="pp-disp text-[22px] tracking-[-0.01em] text-[#12141C]">
        <span className="font-medium">Part</span>Pulse
      </span>
    </span>
  );
}
