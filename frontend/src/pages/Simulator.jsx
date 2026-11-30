
import { useEffect, useState } from 'react'
import { Play, Square, Fan } from 'lucide-react'

function Simulator({ devices, onUpdateDevice }) {
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [statusAnimation, setStatusAnimation] = useState('')

  useEffect(() => {
    async function getStatus() {
      try {
        const response = await fetch('/api/simulator/status')
        if (!response.ok) throw new Error('Could not get simulator status')

        const data = await response.json()
        setRunning(data.running)
      } catch (error) {
        console.error(error)
      }
    }

    getStatus()
  }, [])

  async function controlSimulation(action) {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(`/api/simulator/${action}`, {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Simulator request failed')

      const data = await response.json()
      setMessage(data.message)
      const isRunning = action === 'start'
      setRunning(isRunning)
      setStatusAnimation(isRunning ? 'start' : 'stop')
    } catch (error) {
      console.error(error)
      setMessage('Could not control simulator. Check the backend.')
    } finally {
      setLoading(false)
    }
  }

  const acDevices = devices.filter((device) => device.type === 'ac')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Device Simulator</h2>
        <p className="mt-1 text-sm text-gray-400">
          Simulate smart home device activity without physical hardware.
        </p>
      </div>

      <div className={`rounded-2xl border bg-panel p-6 transition-colors duration-500 ${
        running ? 'border-cyan-400/25' : 'border-line'
      }`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div
            className={`simulator-engine ${running ? 'simulator-engine-running' : ''} ${
              statusAnimation ? `simulator-engine-${statusAnimation}` : ''
            }`}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) setStatusAnimation('')
            }}
          >
            {(running || statusAnimation === 'stop') && (
              <>
                <span className={`simulator-engine-orbit simulator-engine-orbit-one ${
                  statusAnimation === 'stop' ? 'simulator-orbit-stopping' : 'simulator-orbit-running'
                }`} />
                <span className={`simulator-engine-orbit simulator-engine-orbit-two ${
                  statusAnimation === 'stop' ? 'simulator-orbit-stopping' : 'simulator-orbit-running simulator-orbit-delayed'
                }`} />
              </>
            )}
            <div
              className={`simulator-engine-core ${
                running || statusAnimation === 'start'
                  ? 'text-cyan-200'
                  : 'text-slate-400'
              }`}
            >
              <Fan
                size={52}
                strokeWidth={1.5}
                className={
                  statusAnimation === 'start'
                    ? 'simulator-rotor-starting'
                    : statusAnimation === 'stop'
                      ? 'simulator-rotor-stopping'
                      : running
                        ? 'simulator-rotor-running'
                        : ''
                }
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Simulation Engine
            </p>
            <h3
              aria-live="polite"
              className={`mt-2 text-2xl font-bold tracking-tight transition-colors duration-500 sm:text-3xl ${
                running ? 'text-emerald-300' : 'text-slate-200'
              }`}
            >
              Engine {running ? 'Running' : 'Stopped'}
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              {running
                ? 'Live device simulation is active. Readings update every 5 seconds.'
                : 'Start the engine to begin updating simulated device readings.'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => controlSimulation('start')}
            disabled={loading || running}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={17} />
            Start Simulation
          </button>

          <button
            onClick={() => controlSimulation('stop')}
            disabled={loading || !running}
            className="flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-medium text-gray-300 transition duration-200 hover:-translate-y-0.5 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Square size={16} />
            Stop Simulation
          </button>
        </div>

        {message && (
          <p className="mt-4 text-sm text-cyan-400">{message}</p>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-semibold text-white">Simulation Devices</h3>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {acDevices.map((device) => (
            <div
              key={device.id}
              className="rounded-2xl border border-line bg-panel p-5"
            >
              <h4 className="font-medium text-white">{device.name}</h4>
              <p className="mt-1 text-sm text-gray-400">{device.room}</p>
              <p className="mt-4 text-sm text-gray-300">
                Power consumption
              </p>
              <p className="mt-1 text-2xl font-semibold text-cyan-400">
                {device.powerConsumption ?? 0} kW
              </p>
            </div>
          ))}

          {acDevices.length === 0 && (
            <p className="text-sm text-gray-400">
              No AC devices found. Add an AC device to begin.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Simulator
