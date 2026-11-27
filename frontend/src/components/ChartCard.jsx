function ChartCard({ title, subtitle, loading, children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20 ${className}`}
    >
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="text-xs text-gray-500">{subtitle}</p>

      <div className="mt-4 h-56 w-full">
        {loading ? (
          <div className="h-full animate-pulse rounded-xl bg-line"></div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export default ChartCard