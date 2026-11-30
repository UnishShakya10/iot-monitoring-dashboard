
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Thermometer,
  Droplets,
  Clock,
  ArrowRight,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react'
import StatusBadge from './StatusBadge'
import { getStatus, timeAgo } from '../utils/helpers'

function DeviceCard({ device, onToggle, onBrightness, onDelete }) {
  const [showDeletePopup, setShowDeletePopup] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const status = getStatus(device)
  const offline = status === 'offline'
  const isLight = device.type === 'light'
  const isAC = device.type === 'ac'
  const isShade = device.type === 'shade'
  const isSensor = device.type === 'sensor'
  const hasPowerState = isLight || isAC
  const shadePosition = device.position ?? 0
  const isOperating = hasPowerState && Boolean(device.isOn) && !offline
  const isActive = isOperating || (isShade && shadePosition > 0 && !offline)
  const activityLabel = offline
    ? 'Unavailable'
    : isAC
      ? device.isOn ? 'Running' : 'Off'
      : isLight
        ? device.isOn ? 'On' : 'Off'
        : isShade
          ? shadePosition > 0 ? `${shadePosition}% open` : 'Closed'
          : null

  let border = 'border-line'
  if ((isLight || isAC) && device.isOn && !offline) border = 'border-cyan-400/40'
  if (status === 'warning') border = 'border-amber-500/40'

  const handleDelete = async () => {
    if (!onDelete) return

    setDeleting(true)
    const result = await onDelete(device.id)

    if (result !== false) {
      setShowDeletePopup(false)
    }

    setDeleting(false)
  }

  return (
    <>
      <div className={`flex flex-col rounded-2xl border bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 ${border} ${offline ? 'opacity-60' : ''}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-white">{device.name}</h3>
            <p className="text-sm text-gray-400">
              {device.room || device.location || 'No room specified'}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={status} />
            {activityLabel && (
              <span className={`flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none transition-colors ${
                offline
                  ? 'border-red-400/15 bg-red-400/[0.05] text-red-300'
                  : isActive
                    ? 'border-cyan-400/20 bg-cyan-400/[0.08] text-cyan-300'
                    : 'border-slate-400/15 bg-slate-400/[0.05] text-slate-400'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${
                  offline
                    ? 'bg-red-400'
                    : isOperating
                      ? 'device-running-pulse bg-cyan-300'
                      : 'bg-slate-500'
                }`} />
                <span className="text-slate-500">{isShade ? 'Position' : 'Power'}</span>
                {activityLabel}
              </span>
            )}
          </div>
        </div>

        {isSensor && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/20 p-3">
              <div className="flex items-center gap-2 text-gray-400">
                <Thermometer size={16} />
                <span className="text-xs">Temperature</span>
              </div>
              <p className="mt-2 text-xl font-semibold text-white">
                {device.temperature != null ? `${device.temperature}°C` : 'N/A'}
              </p>
            </div>

            <div className="rounded-xl bg-black/20 p-3">
              <div className="flex items-center gap-2 text-gray-400">
                <Droplets size={16} />
                <span className="text-xs">Humidity</span>
              </div>
              <p className="mt-2 text-xl font-semibold text-white">
                {device.humidity != null ? `${device.humidity}%` : device.value || 'N/A'}
              </p>
            </div>
          </div>
        )}

        {isLight && (
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Power</span>
              <button
                onClick={() => onToggle(device.id, !device.isOn)}
                disabled={offline}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${device.isOn ? 'bg-cyan-400 text-gray-950' : 'bg-gray-700 text-white'}`}
              >
                {device.isOn ? 'Turn off' : 'Turn on'}
              </button>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-400">Brightness</span>
                <span className="text-white">{device.brightness ?? 0}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={device.brightness ?? 0}
                onChange={(e) => onBrightness(device.id, Number(e.target.value))}
                disabled={offline || !device.isOn}
                className="w-full cursor-pointer accent-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              />
            </div>
          </div>
        )}

        {isShade && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-400">Shade position</span>
              <span className="text-white">{shadePosition}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={device.position ?? 0}
              onChange={(e) => onBrightness(device.id, Number(e.target.value))}
              disabled={offline}
              className="w-full cursor-pointer accent-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
            />
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-line pt-4 text-xs">
            <span className="flex items-center gap-1 text-gray-400">
              <Clock size={13} />
              {device.updatedAt ? timeAgo(device.updatedAt) : 'Device'}
            </span>

            <Link
              to={`/devices/${device.id}`}
              className="flex items-center gap-1 text-cyan-400 transition hover:text-cyan-300"
            >
              View details
              <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setShowDeletePopup(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
          >
            <Trash2 size={16} />
            Delete device
          </button>
        </div>
      </div>

      {/* Delete confirmation popup */}
      {showDeletePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setShowDeletePopup(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <AlertTriangle size={24} />
              </div>

              <button
                onClick={() => setShowDeletePopup(false)}
                disabled={deleting}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <h2 className="mt-5 text-xl font-semibold text-white">
              Delete device?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">{device.name}</span>?
              This action cannot be undone.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                onClick={() => setShowDeletePopup(false)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={16} />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default DeviceCard
