import { Router } from 'lucide-react'
import { gateway } from '../data/devices'
import StatusBadge from '../components/StatusBadge'

function Gateway({ devices }) {
  const connected = devices.filter((device) => device.online)

  let percent = 0
  if (devices.length > 0) {
    percent = Math.round((connected.length / devices.length) * 100)
  }

  const info = [
    ['IP address', gateway.ip],
    ['Firmware', gateway.firmware],
    ['Last seen', gateway.lastSeen],
  ]

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white">Gateway</h2>
      <p className="mt-1 text-sm text-gray-400">
        The hub your devices connect through
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-400/10 text-cyan-400">
                <Router size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-white">{gateway.name}</h3>
                <p className="text-sm text-gray-400">Main gateway</p>
              </div>
            </div>
            <StatusBadge status={gateway.online ? 'online' : 'offline'} />
          </div>

          <div className="mt-5">
            {info.map((row) => (
              <div
                key={row[0]}
                className="flex items-center justify-between border-t border-line py-3 text-sm"
              >
                <span className="text-gray-400">{row[0]}</span>
                <span className="text-white">{row[1]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20">
          <h3 className="font-semibold text-white">Connected devices</h3>
          <p className="mt-4 text-4xl font-semibold text-white">
            {connected.length}
            <span className="text-lg text-gray-500"> / {devices.length}</span>
          </p>
          <p className="mt-1 text-sm text-gray-400">{percent}% of devices are online</p>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{ width: percent + '%' }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Gateway