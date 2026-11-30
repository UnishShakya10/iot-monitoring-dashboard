
function ChartCard({ title, subtitle, loading, children, className = '' }) {
  return (
    <div
      className={`min-w-0 overflow-hidden rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
      </div>

      <div className="mt-5 h-[260px] w-full min-w-0">
        {loading ? (
          <div className="h-full animate-pulse rounded-xl bg-line" />
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export default ChartCard
