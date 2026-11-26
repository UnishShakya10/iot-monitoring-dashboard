function formatTime(timestamp) {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime())
    ? String(timestamp)
    : new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(date)
}

export default function TelemetryChart({ title, unit, value, points = [], color = '#22D3EE' }) {
  const width = 640
  const height = 190
  const padding = { top: 16, right: 12, bottom: 20, left: 12 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const values = points.map((point) => point.value)
  const minimum = values.length ? Math.min(...values) : 0
  const maximum = values.length ? Math.max(...values) : 1
  const range = maximum === minimum ? Math.max(Math.abs(maximum) * 0.1, 1) : maximum - minimum
  const coordinates = points.map((point, index) => ({
    ...point,
    x: padding.left + (points.length < 2 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth),
    y: padding.top + chartHeight - ((point.value - minimum + (maximum === minimum ? range / 2 : 0)) / range) * chartHeight,
  }))
  const line = coordinates
    .map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`)
    .join(' ')
  const area = coordinates.length > 1
    ? `${line} L ${coordinates.at(-1).x} ${height - padding.bottom} L ${coordinates[0].x} ${height - padding.bottom} Z`
    : ''

  return (
    <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-br from-[#172235] to-[#111827] p-4 shadow-lg shadow-black/10 sm:p-5" aria-label={`${title} monitoring`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold text-slate-200">{title}</h2>
          <p className="mt-1 text-[10px] text-slate-500">Sensor telemetry</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tracking-tight text-white">
            {value ?? '—'}<span className="ml-1 text-sm font-medium text-slate-400">{value == null ? '' : unit}</span>
          </p>
          <p className="mt-1 text-[9px] uppercase tracking-wider text-slate-600">Latest reading</p>
        </div>
      </div>

      <div className="relative mt-4 h-40 sm:h-44">
        <svg
          className="h-full w-full overflow-visible"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${title} historical readings`}
        >
          <defs>
            <linearGradient id={`fill-${title.replace(/\s+/g, '-')}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((lineIndex) => {
            const y = padding.top + (chartHeight / 3) * lineIndex
            return (
              <line
                key={lineIndex}
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray="3 6"
              />
            )
          })}
          {coordinates.length > 1 && (
            <path d={area} fill={`url(#fill-${title.replace(/\s+/g, '-')})`} />
          )}
          {coordinates.length > 1 && (
            <path
              d={line}
              fill="none"
              pathLength="1000"
              stroke={color}
              strokeDasharray="1000"
              strokeDashoffset="1000"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              className="animate-[chart-draw_1.2s_ease-out_forwards]"
            />
          )}
          {coordinates.map((point, index) => (
            <circle
              key={`${point.timestamp}-${index}`}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#111827"
              stroke={color}
              strokeWidth="2.5"
              className="transition-[r] duration-150 hover:[r:6]"
            >
              <title>{`${formatTime(point.timestamp)} · ${point.value}${unit}`}</title>
            </circle>
          ))}
        </svg>

        {coordinates.length === 0 && (
          <div className="absolute inset-0 grid place-items-center px-4 text-center">
            <div className="rounded-lg border border-white/[0.06] bg-[#111827]/80 px-4 py-3">
              <p className="text-[11px] font-medium text-slate-400">History not available</p>
              <p className="mt-1 text-[9px] text-slate-600">The current feed provides readings only.</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-1 flex justify-between text-[9px] text-slate-600">
        <span>{coordinates.length ? formatTime(coordinates[0].timestamp) : 'Historical range'}</span>
        <span>{coordinates.length ? formatTime(coordinates.at(-1).timestamp) : 'Waiting for history data'}</span>
      </div>
    </section>
  )
}
