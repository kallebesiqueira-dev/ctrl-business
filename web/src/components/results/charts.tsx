const DONUT_COLORS = ["#7c3aed", "#22c55e", "#38bdf8", "#f59e0b", "#c4b5fd"];

export function AreaChart({
  data,
  labels,
  callout,
}: {
  data: number[];
  labels: string[];
  callout: string;
}) {
  const width = 460;
  const height = 210;
  const padX = 28;
  const padBottom = 28;
  const padTop = 28;
  const max = Math.max(...data, 1);
  const innerW = width - padX * 2;
  const innerH = height - padBottom - padTop;
  const points = data.map((value, index) => {
    const x = padX + (data.length === 1 ? innerW / 2 : (index / (data.length - 1)) * innerW);
    const y = padTop + innerH - (value / max) * innerH;
    return { x, y, value };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${padX},${height - padBottom} ${line} ${points[points.length - 1]?.x ?? padX},${height - padBottom}`;
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      role="img"
      aria-label={labels.map((label, index) => `${label}: ${data[index]}`).join(", ")}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
        const y = padTop + innerH - tick * innerH;
        return (
          <g key={tick}>
            <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="#efeaf8" />
            <text x={4} y={y + 3} fontSize="10" fill="#8c8699">
              {Math.round(max * tick)}
            </text>
          </g>
        );
      })}
      <defs>
        <linearGradient id="resultsArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#resultsArea)" />
      <polyline points={line} fill="none" stroke="#7c3aed" strokeWidth="3" />
      {points.map((point, index) => (
        <g key={labels[index]}>
          <circle cx={point.x} cy={point.y} r="5" fill="#fff" stroke="#7c3aed" strokeWidth="2.5" />
          <text x={point.x} y={height - 8} textAnchor="middle" fontSize="10" fill="#8c8699">
            {labels[index]}
          </text>
        </g>
      ))}
      {last && (
        <g>
          <rect
            x={Math.min(last.x - 36, width - 84)}
            y={Math.max(4, last.y - 28)}
            width="76"
            height="20"
            rx="10"
            fill="#7c3aed"
          />
          <text
            x={Math.min(last.x + 2, width - 46)}
            y={Math.max(18, last.y - 14)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#fff"
          >
            {callout}
          </text>
        </g>
      )}
    </svg>
  );
}

export function DonutChart({
  segments,
  totalLabel,
}: {
  segments: Array<{ label: string; value: number; percent?: number }>;
  totalLabel: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const r = 58;
  const cx = 80;
  const cy = 80;
  const strokeW = 20;
  const circumference = 2 * Math.PI * r;
  const active = segments.filter((segment) => segment.value > 0);
  const dashes = active.map((segment) => (total > 0 ? (segment.value / total) * circumference : 0));
  const offsets = dashes.map((_, index) => dashes.slice(0, index).reduce((sum, value) => sum + value, 0));

  return (
    <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
      <svg
        viewBox="0 0 160 160"
        className="size-[156px] shrink-0 sm:size-[164px]"
        role="img"
        aria-label={totalLabel}
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#efeaf8" strokeWidth={strokeW} />
        {total > 0 &&
          active.map((segment, index) => (
            <circle
              key={segment.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={DONUT_COLORS[segments.findIndex((item) => item.label === segment.label) % DONUT_COLORS.length]}
              strokeWidth={strokeW}
              strokeDasharray={`${dashes[index]} ${circumference - dashes[index]}`}
              strokeDashoffset={-offsets[index]}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          ))}
        <text x={cx} y={cy - 2} textAnchor="middle" fontSize="22" fontWeight="800" fill="#17141f">
          {total}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="10" fill="#8c8699">
          {totalLabel}
        </text>
      </svg>
      <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
        {segments.map((segment, index) => {
          const pct = segment.percent ?? (total > 0 ? Math.round((segment.value / total) * 1000) / 10 : 0);
          const inactive = segment.value === 0;
          return (
            <li key={segment.label} className="grid grid-cols-[auto_minmax(0,1fr)_3rem] items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: inactive
                    ? "#d9cdff"
                    : DONUT_COLORS[index % DONUT_COLORS.length],
                }}
              />
              <span className={inactive ? "truncate text-ink-faint" : "truncate text-ink"}>
                {segment.label}
              </span>
              <span
                className={
                  inactive
                    ? "text-right text-xs font-semibold tabular-nums text-ink-faint"
                    : "text-right text-xs font-semibold tabular-nums text-ink-soft"
                }
              >
                {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
