import { Link } from 'react-router-dom'
import { Thermometer, Droplets, Clock, ArrowRight } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { getStatus, timeAgo } from '../utils/helpers'

function DeviceCard({ device, onToggle, onBrightness }) {
  const status = getStatus(device)
  const offline = status === 'offline'
  const isLight = device.type === 'light'

  let border = 'border-line'
  if (isLight && device.isOn && !offline) {
    border = 'border-cyan-400/40'
  }
  if (status === 'warning') {
    border = 'border-amber-500/40'
  }

  return (
    <div
      className={`flex flex-col rounded-2xl border bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 ${border} ${
        offline ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-white">{device.name}</h3>
          <p className="text-sm text-gray-400">{device.room}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {device.type === 'sensor' && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-navy/60 p-3">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <Thermometer size={14} /> Temperature
            </p>
            <p className="mt-1 text-lg font-semibold text-white">{device.temperature}°C</p>
          </div>
          <div className="rounded-xl bg-navy/60 p-3">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <Droplets size={14} /> Humidity
            </p>
            <p
              className={`mt-1 text-lg font-semibold ${
                device.humidity > 70 ? 'text-amber-400' : 'text-white'
              }`}
            >
              {device.humidity}%
            </p>
          </div>
        </div>
      )}

      {isLight && (
        <div className="mt-4">
          <button
            disabled={offline}
            onClick={() => onToggle(device.id)}
            className={`w-full rounded-xl border py-2 text-sm font-medium transition disabled:cursor-not-allowed ${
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
            className="mt-3 w-full accent-cyan-400 disabled:opacity-40"
          />
          <p className="text-xs text-gray-500">Brightness: {device.brightness}%</p>
        </div>
      )}

      {device.type === 'shade' && (
        <p className="mt-4 text-sm text-gray-300">{device.position}% open</p>
      )}
      {device.type === 'sensor' && (
        <p className="mt-4 text-sm text-gray-300">Reading: {device.value}</p>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-xs">
        <span className="flex items-center gap-1.5 text-gray-500">
          <Clock size={14} /> {timeAgo(device.lastUpdated)}
        </span>
        <Link
          to={'/devices/' + device.id}
          className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300"
        >
          View details <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  )
}

export default DeviceCard