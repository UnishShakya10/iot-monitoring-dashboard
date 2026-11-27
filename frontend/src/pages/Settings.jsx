import { useState } from 'react'

function Toggle({ on, onClick, label }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        on ? 'bg-cyan-400' : 'bg-line'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          on ? 'left-5' : 'left-0.5'
        }`}
      ></span>
    </button>
  )
}

function Settings() {
  const [alertsOn, setAlertsOn] = useState(true)
  const [offlineOn, setOfflineOn] = useState(true)

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white">Settings</h2>
      <p className="mt-1 text-sm text-gray-400">Manage how the dashboard behaves</p>

      <div className="mt-6 max-w-2xl rounded-2xl border border-line bg-linear-to-br from-card to-panel p-5 shadow-lg shadow-black/20">
        <h3 className="font-semibold text-white">Notifications</h3>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line py-4">
          <div>
            <p className="text-sm text-white">Alert notifications</p>
            <p className="text-xs text-gray-500">Show a notice when a new alert appears</p>
          </div>
          <Toggle
            on={alertsOn}
            onClick={() => setAlertsOn(!alertsOn)}
            label="Alert notifications"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="text-sm text-white">Offline device warnings</p>
            <p className="text-xs text-gray-500">Notify me when a device goes offline</p>
          </div>
          <Toggle
            on={offlineOn}
            onClick={() => setOfflineOn(!offlineOn)}
            label="Offline device warnings"
          />
        </div>
      </div>
    </div>
  )
}

export default Settings