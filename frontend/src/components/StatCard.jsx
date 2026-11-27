function StatCard({ label, value, hint, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:border-cyan-400/40">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{label}</p>
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-4 text-4xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </div>
  )
}

export default StatCard