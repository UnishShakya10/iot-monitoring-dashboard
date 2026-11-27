import { Cpu, Wifi, WifiOff, TriangleAlert } from 'lucide-react'
import StatCard from '../components/StatCard'
import StatCardSkeleton from '../components/StatCardSkeleton'
import ChartCard from '../components/ChartCard'
import TelemetryLine from '../components/TelemetryLine'
import StatusDonut from '../components/StatusDonut'
import TelemetryHistory from '../components/TelemetryHistory'

function Dashboard({ devices, telemetry, alerts, loading }) {
  const online = devices.filter((device) => device.online)
  const offline = devices.filter((device) => !device.online)
  const activeAlerts = alerts.filter((alert) => !alert.resolved)
  const criticalAlerts = activeAlerts.filter((alert) => alert.level === 'danger')

  let onlinePercent = 0
  if (devices.length > 0) {
    onlinePercent = Math.round((online.length / devices.length) * 100)
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white">Overview</h2>
      <p className="mt-1 text-sm text-gray-400">
        Live status of all registered devices
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          [1, 2, 3, 4].map((n) => <StatCardSkeleton key={n} />)
        ) : (
          <>
            <StatCard
              label="Registered devices"
              value={devices.length}
              hint="Across all rooms"
              icon={Cpu}
              color="bg-cyan-400/10 text-cyan-400"
            />
            <StatCard
              label="Online"
              value={online.length}
              hint={onlinePercent + '% of all devices'}
              icon={Wifi}
              color="bg-green-500/10 text-green-500"
            />
            <StatCard
              label="Offline"
              value={offline.length}
              hint={offline.length > 0 ? 'Needs attention' : 'Everything connected'}
              icon={WifiOff}
              color="bg-red-500/10 text-red-500"
            />
            <StatCard
              label="Active alerts"
              value={activeAlerts.length}
              hint={criticalAlerts.length + ' critical'}
              icon={TriangleAlert}
              color="bg-amber-500/10 text-amber-500"
            />
          </>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Temperature" subtitle="09:00 to 14:00, in °C" loading={loading}>
          <TelemetryLine
            data={telemetry}
            dataKey="temperature"
            name="Temperature"
            unit="°C"
            color="#22D3EE"
          />
        </ChartCard>

        <ChartCard title="Humidity" subtitle="09:00 to 14:00, in %" loading={loading}>
          <TelemetryLine
            data={telemetry}
            dataKey="humidity"
            name="Humidity"
            unit="%"
            color="#3B82F6"
          />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Device status" subtitle="Online, warning and offline" loading={loading}>
          <StatusDonut devices={devices} />
        </ChartCard>

        <ChartCard
          title="Telemetry history"
          subtitle="Temperature and humidity together"
          loading={loading}
          className="lg:col-span-2"
        >
          <TelemetryHistory data={telemetry} />
        </ChartCard>
      </div>
    </div>
  )
}

export default Dashboard