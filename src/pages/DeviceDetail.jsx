import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Thermometer, Droplets, Clock } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { getStatus, timeAgo } from '../utils/helpers'

function DeviceDetail({ devices, loading, onToggle, onBrightness, onPosition }) {
  const { id } = useParams()
  const device = devices.find((item) => item.id === Number(id))

  if (loading) {
    return <p className="text-gray-400">Loading device...</p>
  }

  if (!device) {
    return (
      <div>
        <Link to="/devices" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft size={16} /> Devices
        </Link>
        <p className="mt-6 text-white">Device not found.</p>
      </div>
    )
  }

  const status = getStatus(device)
  const offline = status === 'offline'
  const isSensor = device.type === 'sensor'

  return (
    <div>
      <Link to="/devices" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white">
        <ArrowLeft size={16} /> Devices
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">{device.name}</h2>
          <p className="text-sm text-gray-400">
            {device.room} · {device.type}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className={`mt-6 grid gap-4 ${isSensor ? 'sm:grid-cols-3' : ''}`}>
        {isSensor && (
          <>
            <div className="rounded-2xl border border-line bg-card p-5">
              <p className="flex items-center gap-2 text-sm text-gray-400">
                <Thermometer size={16} /> Temperature
              </p>
              <p className="mt-2 text-3xl font-semibold text-white">{device.temperature}°C</p>
            </div>
            <div className="rounded-2xl border border-line bg-card p-5">
              <p className="flex items-center gap-2 text-sm text-gray-400">
                <Droplets size={16} /> Humidity
              </p>
              <p
                className={`mt-2 text-3xl font-semibold ${
                  device.humidity > 70 ? 'text-amber-400' : 'text-white'
                }`}
              >
                {device.humidity}%
              </p>
            </div>
          </>
        )}

        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="flex items-center gap-2 text-sm text-gray-400">
            <Clock size={16} /> Last updated
          </p>
          <p className="mt-2 text-3xl font-semibold text-white">{timeAgo(device.lastUpdated)}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-card p-5">
        <h3 className="font-semibold text-white">Controls</h3>
        {offline && (
          <p className="mt-2 text-sm text-red-400">This device is offline, so controls are disabled.</p>
        )}

        {device.type === 'light' && (
          <div className="mt-4 max-w-sm">
            <button
              disabled={offline}
              onClick={() => onToggle(device.id)}
              className={`w-full rounded-xl border py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                device.isOn
                  ? 'border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  : 'border-green-500/40 bg-green-500/10 text-green-400 hover:bg-green-500/20'
              }`}
            >
              {device.isOn ? 'Turn off' : 'Turn on'}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={device.brightness}
              disabled={offline || !device.isOn}
              onChange={(e) => onBrightness(device.id, Number(e.target.value))}
              className="mt-4 w-full accent-cyan-400 disabled:opacity-40"
            />
            <p className="text-sm text-gray-400">Brightness: {device.brightness}%</p>
          </div>
        )}

        {device.type === 'shade' && (
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="relative h-32 w-24 overflow-hidden rounded border-2 border-line bg-blue-900/50">
              <div
                className="absolute inset-x-0 top-0 border-b-2 border-slate-500 bg-slate-600 transition-all"
                style={{ height: 100 - device.position + '%' }}
              ></div>
            </div>

            <div className="w-full max-w-sm flex-1">
              <p className="text-3xl font-semibold text-cyan-400">{device.position}% open</p>
              <input
                type="range"
                min="0"
                max="100"
                value={device.position}
                disabled={offline}
                onChange={(e) => onPosition(device.id, Number(e.target.value))}
                className="mt-3 w-full accent-cyan-400 disabled:opacity-40"
              />
              <div className="mt-3 flex gap-2">
                <button
                  disabled={offline}
                  onClick={() => onPosition(device.id, 100)}
                  className="flex-1 rounded-xl border border-line py-2 text-sm text-gray-300 hover:bg-panel disabled:opacity-50"
                >
                  Open
                </button>
                <button
                  disabled={offline}
                  onClick={() => onPosition(device.id, 50)}
                  className="flex-1 rounded-xl border border-line py-2 text-sm text-gray-300 hover:bg-panel disabled:opacity-50"
                >
                  Half
                </button>
                <button
                  disabled={offline}
                  onClick={() => onPosition(device.id, 0)}
                  className="flex-1 rounded-xl border border-line py-2 text-sm text-gray-300 hover:bg-panel disabled:opacity-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {device.type === 'sensor' && (
          <p className="mt-4 text-2xl text-white">Reading: {device.value}</p>
        )}
      </div>
    </div>
  )
}

export default DeviceDetail