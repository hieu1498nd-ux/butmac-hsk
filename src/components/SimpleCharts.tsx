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

export interface RadarPoint {
  skill: string;
  value: number; // 0..100
}

export function RadarChartSvg({
  title,
  points,
}: {
  title: string;
  points: RadarPoint[];
}) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 90;
  const rings = [20, 40, 60, 80, 100];
  const n = Math.max(points.length, 3);

  const angleFor = (idx: number) => (-Math.PI / 2) + (idx * 2 * Math.PI) / n;

  const polyPoints = points
    .map((p, idx) => {
      const ratio = Math.max(0, Math.min(100, p.value)) / 100;
      const a = angleFor(idx);
      const x = cx + Math.cos(a) * radius * ratio;
      const y = cy + Math.sin(a) * radius * ratio;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="chart-box">
      <div className="chart-title">{title}</div>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={title}
        className="radar-svg"
      >
        {rings.map((r) => {
          const ringPts = points
            .map((_, idx) => {
              const a = angleFor(idx);
              const x = cx + Math.cos(a) * radius * (r / 100);
              const y = cy + Math.sin(a) * radius * (r / 100);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={r}
              points={ringPts}
              fill="none"
              stroke="var(--rule)"
              strokeDasharray={r === 100 ? undefined : '3 3'}
            />
          );
        })}

        {points.map((p, idx) => {
          const a = angleFor(idx);
          const x2 = cx + Math.cos(a) * radius;
          const y2 = cy + Math.sin(a) * radius;
          const lx = cx + Math.cos(a) * (radius + 22);
          const ly = cy + Math.sin(a) * (radius + 22);
          return (
            <g key={p.skill}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="var(--rule)" />
              <text
                x={lx}
                y={ly + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--ink)"
              >
                {p.skill} ({Math.round(p.value)}%)
              </text>
            </g>
          );
        })}

        <polygon
          points={polyPoints}
          fill="rgba(163, 38, 29, 0.2)"
          stroke="var(--seal)"
          strokeWidth="2"
        />

        {points.map((p, idx) => {
          const ratio = Math.max(0, Math.min(100, p.value)) / 100;
          const a = angleFor(idx);
          const x = cx + Math.cos(a) * radius * ratio;
          const y = cy + Math.sin(a) * radius * ratio;
          return (
            <circle key={p.skill} cx={x} cy={y} r="4" fill="var(--seal)">
              <title>
                {p.skill}: {Math.round(p.value)}%
              </title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}

export function HeatmapSvg({
  title,
  activityDates,
  days = 84,
}: {
  title: string;
  activityDates: Record<string, number>;
  days?: number;
}) {
  const weeks = Math.ceil(days / 7);
  const cell = 14;
  const gap = 4;
  const width = weeks * (cell + gap) + 24;
  const height = 7 * (cell + gap) + 24;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: { x: number; y: number; date: string; count: number; level: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const offset = days - 1 - i;
    const col = Math.floor(offset / 7);
    const row = offset % 7;
    const count = activityDates[iso] ?? 0;
    const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
    cells.push({
      x: 12 + col * (cell + gap),
      y: 12 + row * (cell + gap),
      date: iso,
      count,
      level,
    });
  }

  const levelClasses = [
    'heatmap-lvl-0',
    'heatmap-lvl-1',
    'heatmap-lvl-2',
    'heatmap-lvl-3',
    'heatmap-lvl-4',
  ];

  return (
    <div className="chart-box">
      <div className="chart-title">{title}</div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={title}
        style={{ width: '100%', height: 'auto', maxWidth: 460 }}
      >
        {cells.map((c) => (
          <rect
            key={c.date}
            x={c.x}
            y={c.y}
            width={cell}
            height={cell}
            rx={3}
            className={levelClasses[c.level]}
          >
            <title>
              {c.date}: {c.count} hoạt động
            </title>
          </rect>
        ))}
      </svg>
      <div className="heatmap-legend">
        <span>Ít</span>
        {levelClasses.map((cls, idx) => (
          <span key={idx} className={`heatmap-swatch ${cls}`} />
        ))}
        <span>Nhiều</span>
      </div>
    </div>
  );
}
