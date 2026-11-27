const radius = 43
const circumference = 2 * Math.PI * radius

export default function DeviceDistributionChart({ online, offline }) {
  const total = online + offline
  const onlineLength = total ? (online / total) * circumference : 0
  const offlineLength = total ? (offline / total) * circumference : 0
  const onlinePercent = total ? Math.round((online / total) * 100) : 0

  return (
    <section className="rounded-xl border border-white/[0.07] bg-gradient-to-br from-[#172235] to-[#111827] p-4 shadow-lg shadow-black/10 sm:p-5" aria-labelledby="device-distribution-heading">
      <div>
        <h2 className="text-xs font-semibold text-slate-200" id="device-distribution-heading">Device distribution</h2>
        <p className="mt-1 text-[10px] text-slate-500">Connectivity across registered devices</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
        <div className="relative h-36 w-36 shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" role="img" aria-label={`${online} online and ${offline} offline devices`}>
            <title>{`${online} online · ${offline} offline`}</title>
            <circle cx="60" cy="60" r={radius} fill="none" stroke="#263349" strokeWidth="11" />
            {onlineLength > 0 && (
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#22D3EE"
                strokeWidth="11"
                strokeDasharray={`${onlineLength} ${circumference - onlineLength}`}
                strokeLinecap="round"
                className="transition-[stroke-dasharray] duration-700"
              />
            )}
            {offlineLength > 0 && (
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#EF4444"
                strokeWidth="11"
                strokeDasharray={`${offlineLength} ${circumference - offlineLength}`}
                strokeDashoffset={-onlineLength}
                strokeLinecap="round"
                className="transition-[stroke-dasharray,stroke-dashoffset] duration-700"
              />
            )}
          </svg>
          <div className="absolute inset-0 grid content-center justify-items-center">
            <span className="text-2xl font-semibold text-white">{total}</span>
            <span className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-500">devices</span>
          </div>
        </div>

        <div className="grid min-w-32 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Online
            </div>
            <p className="mt-1.5 text-lg font-semibold text-cyan-300">{online}<span className="ml-1.5 text-[10px] font-normal text-slate-500">{onlinePercent}%</span></p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Offline
            </div>
            <p className="mt-1.5 text-lg font-semibold text-red-300">{offline}<span className="ml-1.5 text-[10px] font-normal text-slate-500">{total ? 100 - onlinePercent : 0}%</span></p>
          </div>
        </div>
      </div>
    </section>
  )
}
