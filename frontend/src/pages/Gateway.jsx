
import { Router, Wifi, WifiOff, Activity, ShieldCheck, Clock3 } from 'lucide-react'
import { gateway } from '../data/devices'
import StatusBadge from '../components/StatusBadge'

function Gateway({ devices }) {
  const connected = devices.filter((device) => device.online)
  const disconnected = devices.filter((device) => !device.online)

  const percent = devices.length
    ? Math.round((connected.length / devices.length) * 100)
    : 0

  const info = [
    ['IP address', gateway.ip],
    ['Firmware version', gateway.firmware],
    ['Last seen', gateway.lastSeen],
  ]

  const stats = [
    {
      label: 'Total devices',
      value: devices.length,
      icon: Router,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      label: 'Connected',
      value: connected.length,
      icon: Wifi,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
    },
    {
      label: 'Disconnected',
      value: disconnected.length,
      icon: WifiOff,
      color: 'text-red-400',
      bg: 'bg-red-400/10',
    },
    {
      label: 'Connection rate',
      value: `${percent}%`,
      icon: Activity,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h2 className="text-2xl font-semibold text-white">Gateway Overview</h2>
        <p className="mt-1 text-sm text-gray-400">
          Monitor your central hub and connected smart home devices.
        </p>
      </div>

      {/* Gateway information */}
      <div className="rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-xl bg-cyan-400/10 text-cyan-400">
              <Router size={28} />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white">
                {gateway.name}
              </h3>
              <p className="text-sm text-gray-400">Primary smart home gateway</p>
            </div>
          </div>

          <StatusBadge status={gateway.online ? 'online' : 'offline'} />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {info.map((row) => (
            <div key={row[0]} className="rounded-xl bg-card p-4">
              <p className="text-sm text-gray-400">{row[0]}</p>
              <p className="mt-2 break-words font-medium text-white">
                {row[1]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-line bg-panel p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-400">{stat.label}</p>
                <div className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-semibold text-white">
                {stat.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Connection overview */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Device connectivity</h3>
            <Activity size={20} className="text-cyan-400" />
          </div>

          <div className="mt-5 flex items-end justify-between">
            <div>
              <p className="text-4xl font-semibold text-white">{percent}%</p>
              <p className="mt-1 text-sm text-gray-400">
                Devices currently online
              </p>
            </div>

            <p className="text-sm text-gray-400">
              {connected.length} of {devices.length}
            </p>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2 text-gray-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Online ({connected.length})
            </span>

            <span className="flex items-center gap-2 text-gray-400">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              Offline ({disconnected.length})
            </span>
          </div>
        </div>

        {/* Gateway health */}
        <div className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-400/10 p-2.5 text-emerald-400">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-white">Gateway health</h3>
              <p className="text-sm text-gray-400">Current connection status</p>
            </div>
          </div>

          <div className="mt-5">
            <p className={`text-xl font-semibold ${
              gateway.online ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {gateway.online ? 'Gateway is operational' : 'Gateway is offline'}
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              {gateway.online
                ? 'The gateway is currently marked online. Connected devices can be monitored through this hub.'
                : 'The gateway is currently marked offline. Check its power and network connection.'}
            </p>
          </div>
        </div>
      </div>

      {/* Connected devices */}
      <div className="rounded-2xl border border-line bg-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white">Connected devices</h3>
            <p className="mt-1 text-sm text-gray-400">
              Device connection status through this gateway
            </p>
          </div>

          <Router className="text-cyan-400" size={22} />
        </div>

        <div className="mt-5 divide-y divide-line">
          {devices.map((device) => (
            <div
              key={device.id}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className={`rounded-lg p-2 ${
                  device.online
                    ? 'bg-emerald-400/10 text-emerald-400'
                    : 'bg-red-400/10 text-red-400'
                }`}>
                  {device.online ? <Wifi size={19} /> : <WifiOff size={19} />}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-medium text-white">
                    {device.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Device ID: {device.id}
                  </p>
                </div>
              </div>

              <StatusBadge status={device.online ? 'online' : 'offline'} />
            </div>
          ))}

          {devices.length === 0 && (
            <p className="py-6 text-center text-sm text-gray-400">
              No devices are registered with this gateway.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Gateway
