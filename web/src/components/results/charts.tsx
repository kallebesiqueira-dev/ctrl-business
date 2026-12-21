/*
  Dependency-free server-rendered SVG charts for the Risultati page.
  Essential visuals only (spec §17) — no client JS.
*/

export function BarChart({
  data,
  labels,
}: {
  data: number[];
  labels: string[];
}) {
  const width = 420;
  const height = 180;
  const padBottom = 24;
  const max = Math.max(...data, 1);
  const barW = width / data.length;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      role="img"
      aria-label={labels.map((l, i) => `${l}: ${data[i]}`).join(", ")}
    >
      {data.map((v, i) => {
        const h = Math.round(((height - padBottom - 20) * v) / max);
        const x = i * barW + barW * 0.2;
        const y = height - padBottom - h;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW * 0.6}
              height={h}
              rx={6}
              fill="url(#barGradient)"
            />
            {v > 0 && (
              <text
                x={x + barW * 0.3}
                y={y - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#49198a"
              >
                {v}
              </text>
            )}
            <text
              x={x + barW * 0.3}
              y={height - 6}
              textAnchor="middle"
              fontSize="10"
              fill="#8c8699"
            >
              {labels[i]}
            </text>
          </g>
        );
      })}
      <defs>
        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const DONUT_COLORS = ["#7c3aed", "#22c55e", "#f59e0b", "#38bdf8", "#f472b6"];

export function DonutChart({
  segments,
}: {
  segments: Array<{ label: string; value: number }>;
}) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  if (total === 0) return null;

  const r = 60;
  const cx = 75;
  const cy = 75;
  const strokeW = 26;
  const circumference = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg
        viewBox="0 0 150 150"
        className="size-36"
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}
      >
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = frac * circumference;
          const el = (
            <circle
              key={s.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth={strokeW}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          );
          offset += dash;
          return el;
        })}
        <text
          x={cx}
          y={cy + 5}
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="#17141f"
        >
          {total}
        </text>
      </svg>
      <ul className="space-y-2 text-sm">
        {segments.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span
              className="size-3 rounded-full"
              style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
            />
            <span className="text-ink">{s.label}</span>
            <span className="font-semibold text-ink-soft">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
