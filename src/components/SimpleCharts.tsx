interface BarDatum {
  key: string;
  label: string;
  value: number;
  sublabel?: string;
}

interface BarChartSvgProps {
  title: string;
  data: BarDatum[];
  unit: string;
  accent?: 'seal' | 'jade' | 'slate';
}

export function BarChartSvg({ title, data, unit, accent = 'seal' }: BarChartSvgProps) {
  const width = 680;
  const height = 210;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 22;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const step = data.length > 0 ? chartW / data.length : chartW;
  const barW = Math.max(10, Math.min(34, step * 0.58));
  const fillVar =
    accent === 'jade' ? 'var(--jade)' : accent === 'slate' ? 'var(--slate)' : 'var(--seal)';

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        role="img"
        aria-label={title}
      >
        {/* Horizontal reference lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartH * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="var(--rule)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--ink-muted)"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const barH = d.value > 0 ? Math.max(3, (d.value / maxVal) * chartH) : 0;
          const x = padLeft + idx * step + (step - barW) / 2;
          const y = padTop + chartH - barH;
          return (
            <g key={d.key}>
              <rect x={x} y={y} width={barW} height={barH} rx="2" fill={fillVar}>
                <title>
                  {d.label}: {d.value} {unit}
                  {d.sublabel ? ` (${d.sublabel})` : ''}
                </title>
              </rect>
              {d.value > 0 && (
                <text
                  x={x + barW / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="var(--ink)"
                >
                  {d.value}
                </text>
              )}
              <text
                x={x + barW / 2}
                y={height - 14}
                textAnchor="middle"
                fontSize="11"
                fill="var(--ink-muted)"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface TrendPoint {
  id: string;
  label: string;
  percent: number;
  meta: string;
}

interface MockTrendSvgProps {
  title: string;
  points: TrendPoint[];
}

export function MockTrendSvg({ title, points }: MockTrendSvgProps) {
  const width = 680;
  const height = 210;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (points.length - 1)) * chartW;
    const y = padTop + chartH * (1 - Math.max(0, Math.min(100, p.percent)) / 100);
    return { ...p, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        role="img"
        aria-label={title}
      >
        {[0, 25, 50, 75, 100].map((pct) => {
          const y = padTop + chartH * (1 - pct / 100);
          return (
            <g key={pct}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={pct === 60 ? 'var(--jade)' : 'var(--rule)'}
                strokeDasharray={pct === 50 ? '4 4' : undefined}
                strokeWidth="1"
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--ink-muted)"
              >
                {pct}%
              </text>
            </g>
          );
        })}

        {/* 60% passing benchmark line */}
        <line
          x1={padLeft}
          y1={padTop + chartH * 0.4}
          x2={width - padRight}
          y2={padTop + chartH * 0.4}
          stroke="var(--jade)"
          strokeDasharray="5 4"
          strokeWidth="1.2"
        />
        <text
          x={width - padRight}
          y={padTop + chartH * 0.4 - 4}
          textAnchor="end"
          fontSize="10"
          fill="var(--jade)"
        >
          Mốc đạt 60%
        </text>

        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--seal)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyline}
          />
        )}

        {coords.map((c) => (
          <g key={c.id}>
            <circle cx={c.x} cy={c.y} r="5" fill="var(--surface)" stroke="var(--seal)" strokeWidth="2.5">
              <title>
                {c.label}: {c.percent}% ({c.meta})
              </title>
            </circle>
            <text
              x={c.x}
              y={c.y - 10}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--ink)"
            >
              {c.percent}%
            </text>
            <text
              x={c.x}
              y={height - 14}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink-muted)"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
