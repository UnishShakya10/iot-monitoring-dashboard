import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  CircleAlert,
  Clock3,
  Cpu,
  Wifi,
  WifiOff,
  TriangleAlert,
} from 'lucide-react'
import StatCard from '../components/StatCard'
import StatCardSkeleton from '../components/StatCardSkeleton'
import ChartCard from '../components/ChartCard'
import TelemetryLine from '../components/TelemetryLine'
import StatusDonut from '../components/StatusDonut'
import TelemetryHistory from '../components/TelemetryHistory'
import { timeAgo } from '../utils/helpers'

function alertTime(timestamp) {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? 'Time unavailable' : timeAgo(timestamp)
}

function Dashboard({ devices, telemetry, alerts, loading }) {
  const online = devices.filter((device) => device.online)
  const offline = devices.filter((device) => !device.online)
  const activeAlerts = alerts.filter((alert) => !alert.resolved)
  const criticalAlerts = activeAlerts.filter((alert) => alert.level === 'danger')
  const onlinePercent = devices.length
    ? Math.round((online.length / devices.length) * 100)
    : 0

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
            <Activity size={14} />
            Smart home overview
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Your home, at a glance
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Monitor device health and environmental conditions in real time.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-2 text-xs font-medium text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          {loading ? 'Connecting to devices' : 'Monitoring active'}
        </div>
      </div>

      <section aria-label="Device summary">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Device summary</h3>
          <Link
            to="/devices"
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
          >
            View devices <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            [1, 2, 3, 4].map((n) => <StatCardSkeleton key={n} />)
          ) : (
            <>
              <StatCard
                label="Registered devices"
                value={devices.length}
                hint="Across all rooms"
                icon={Cpu}
                color="bg-cyan-400/10 text-cyan-300"
              />
              <StatCard
                label="Online"
                value={online.length}
                hint={`${onlinePercent}% of all devices`}
                icon={Wifi}
                color="bg-emerald-400/10 text-emerald-300"
              />
              <StatCard
                label="Offline"
                value={offline.length}
                hint={offline.length > 0 ? 'Needs attention' : 'Everything connected'}
                icon={WifiOff}
                color="bg-rose-400/10 text-rose-300"
              />
              <StatCard
                label="Active alerts"
                value={activeAlerts.length}
                hint={`${criticalAlerts.length} critical`}
                icon={TriangleAlert}
                color="bg-amber-400/10 text-amber-300"
              />
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="environment-heading">
        <div className="mb-3">
          <h3 id="environment-heading" className="text-sm font-semibold text-slate-200">
            Environmental trends
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Recent sensor readings across your home
          </p>
        </div>
        <div className="grid min-w-0 gap-4 lg:grid-cols-2">
          <ChartCard title="Temperature" subtitle="Recent readings · °C" loading={loading}>
            <TelemetryLine
              data={telemetry}
              dataKey="temperature"
              name="Temperature"
              unit="°C"
              color="#22D3EE"
            />
          </ChartCard>

          <ChartCard title="Humidity" subtitle="Recent readings · %" loading={loading}>
            <TelemetryLine
              data={telemetry}
              dataKey="humidity"
              name="Humidity"
              unit="%"
              color="#818CF8"
            />
          </ChartCard>
        </div>
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-4" aria-label="Detailed monitoring">
        <ChartCard
          title="Device health"
          subtitle="Connectivity and warnings"
          loading={loading}
          className="xl:col-span-1"
        >
          <StatusDonut devices={devices} />
        </ChartCard>

        <ChartCard
          title="Telemetry history"
          subtitle="Temperature and humidity together"
          loading={loading}
          className="xl:col-span-2"
        >
          <TelemetryHistory data={telemetry} />
        </ChartCard>

        <ChartCard
          title="Recent alerts"
          subtitle={`${activeAlerts.length} unresolved`}
          loading={loading}
          className="xl:col-span-1"
        >
          <div className="flex h-full flex-col">
            {activeAlerts.length ? (
              <ul className="divide-y divide-white/[0.06]">
                {activeAlerts.slice(0, 4).map((alert) => {
                  const critical = alert.level === 'danger'
                  return (
                    <li key={alert.id} className="flex gap-3 py-3 first:pt-1">
                      <span
                        className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                          critical
                            ? 'bg-rose-400/10 text-rose-300'
                            : 'bg-amber-400/10 text-amber-300'
                        }`}
                      >
                        {critical ? <CircleAlert size={16} /> : <TriangleAlert size={16} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-medium leading-5 text-slate-200">
                          {alert.message}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                          <Clock3 size={11} />
                          {alertTime(alert.time)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="grid flex-1 content-center justify-items-center text-center">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
                  <Wifi size={18} />
                </span>
                <p className="mt-3 text-sm font-medium text-slate-200">All clear</p>
                <p className="mt-1 text-xs text-slate-500">No active alerts right now.</p>
              </div>
            )}
            {activeAlerts.length > 4 && (
              <p className="mt-auto pt-2 text-[10px] text-slate-500">
                Showing 4 of {activeAlerts.length} active alerts
              </p>
            )}
          </div>
        </ChartCard>
      </section>
    </div>
  )
}

export default Dashboard
