function StatCard({ label, value, hint, icon: Icon, color }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-card to-panel p-4 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/30 sm:p-5">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400 sm:text-sm">{label}</p>
        <div className={`grid h-9 w-9 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10 ${color}`}>
          <Icon size={18} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">{hint}</p>
    </div>
  )
}

export default StatCard