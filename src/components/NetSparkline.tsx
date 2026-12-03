interface NetSparklineProps {
  points: { week: string; net: number }[];
  maxNet: number;
}

export function NetSparkline({ points, maxNet }: NetSparklineProps) {
  if (!points || points.length === 0) return null;

  const width = 260;
  const height = 64;
  const padX = 16;
  const padY = 12;

  const values = points.map((p) => p.net);
  const minVal = Math.max(0, Math.min(...values) - 5);
  const maxVal = Math.min(maxNet, Math.max(...values) + 5);
  const range = Math.max(1, maxVal - minVal);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.net - minVal) / range) * (height - padY * 2);
    return { x, y, ...p };
  });

  const pathD = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaD =
    coords.length > 1
      ? `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${
          height - 4
        } L ${coords[0].x.toFixed(1)} ${height - 4} Z`
      : "";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Son {points.length} Deneme Net Seyri</span>
        <span className="font-mono tabular-nums text-slate-600">
          {points[0].net} → {points[points.length - 1].net}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-14 overflow-visible"
        role="img"
        aria-label="Son haftaların deneme neti grafiği"
      >
        <defs>
          <linearGradient id="netSparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0F766E" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {areaD && <path d={areaD} fill="url(#netSparkFill)" />}
        {coords.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke="#0F766E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {coords.map((c, idx) => {
          const isLast = idx === coords.length - 1;
          return (
            <g key={c.week}>
              <circle
                cx={c.x}
                cy={c.y}
                r={isLast ? 4 : 2.75}
                fill={isLast ? "#0F766E" : "#FFFFFF"}
                stroke="#0F766E"
                strokeWidth="2"
              />
              <text
                x={c.x}
                y={height + 10}
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                {c.week}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
