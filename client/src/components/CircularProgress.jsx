export function CircularProgress({
  percentage = 0,
  hasData = true,
  size = 156,
  strokeWidth = 10,
  status = 'safe',
  label = 'Overall',
  sublabel,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = hasData ? Math.min(100, Math.max(0, percentage)) : 0;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    !hasData
      ? '#333333'
      : status === 'critical'
      ? '#E47777'
      : status === 'warning'
      ? '#C5A46D'
      : '#70C99A';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#222222"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="text-[28px] font-semibold tracking-tight text-[#F5F5F5] tabular leading-none">
          {hasData ? `${clamped.toFixed(clamped % 1 === 0 ? 0 : 1)}%` : '—'}
        </span>
        {label && (
          <span className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-[#929292]">
            {label}
          </span>
        )}
        {sublabel && <span className="mt-0.5 text-[11px] text-[#5F5F5F]">{sublabel}</span>}
      </div>
    </div>
  );
}
