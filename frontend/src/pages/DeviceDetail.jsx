import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Thermometer,
  Droplets,
  Clock,
  Power,
  Fan,
  Snowflake,
  Wind,
  Zap,
  Sun,
} from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { getStatus, timeAgo } from '../utils/helpers'

function DeviceDetail({
  devices,
  loading,
  onToggle,
  onBrightness,
  onPosition,
  onUpdateDevice,
}) {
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
  const isAC = device.type === 'ac'
  const isLight = device.type === 'light'

  async function updateAC(data) {
    if (offline) return
    await onUpdateDevice(device.id, data)
  }

  const fanSpeed = device.fanSpeed || 'auto'
  const mode = device.mode || 'cool'
  const targetTemp = device.targetTemperature ?? 22
  const brightness = device.brightness ?? 70
  const position = device.position ?? 0
  const acActive = device.isOn && !offline

  const airflowMotion = {
    low: { flow: '5.2s', orbit: '34s', reverseOrbit: '26s', innerOrbit: '19s', louver: '2.8s' },
    medium: { flow: '3.8s', orbit: '25s', reverseOrbit: '19s', innerOrbit: '14s', louver: '2.1s' },
    high: { flow: '2.5s', orbit: '16s', reverseOrbit: '12s', innerOrbit: '8.5s', louver: '1.4s' },
    auto: { flow: '4s', orbit: '27s', reverseOrbit: '20s', innerOrbit: '14s', louver: '2.2s' },
  }[fanSpeed] || { flow: '4s', orbit: '27s', reverseOrbit: '20s', innerOrbit: '14s', louver: '2.2s' }

  const airflowColor = {
    cool: '#22d3ee',
    dry: '#a78bfa',
    fan: '#60a5fa',
    auto: '#34d399',
  }[mode]

  const modeLabel = {
    cool: 'Cooling',
    dry: 'Dry mode',
    fan: 'Fan only',
    auto: 'Automatic',
  }[mode]

  return (
    <div className="pb-8">
      <Link to="/devices" className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
        <ArrowLeft size={16} /> Back to devices
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-400">
            Smart home / Device
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-white">{device.name}</h2>
          <p className="mt-1 text-sm capitalize text-gray-400">
            {device.room || device.location} <span className="mx-1 text-gray-600">/</span> {device.type}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* AIR CONDITIONER */}
      {isAC && (
        <div className="mt-6">
          <div className="grid items-stretch gap-4 xl:grid-cols-[1.3fr_0.9fr]">

            {/* AC VISUALIZATION */}
            <section
              className="relative flex min-h-[430px] flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#101a2a]"
              style={{
                '--air-color': airflowColor,
                '--air-duration': airflowMotion.flow,
                '--vortex-duration': airflowMotion.orbit,
                '--vortex-reverse-duration': airflowMotion.reverseOrbit,
                '--vortex-inner-duration': airflowMotion.innerOrbit,
                '--vent-duration': airflowMotion.louver,
              }}
            >
              <div
                aria-hidden="true"
                className={`ac-atmosphere ${acActive ? 'ac-atmosphere-active' : ''}`}
                style={{
                  background: `radial-gradient(ellipse at 70% 48%, ${airflowColor}55 0%, transparent 72%)`,
                }}
              />

              <div className="relative flex items-start justify-between p-5 sm:p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Indoor climate
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Air conditioning</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {acActive ? `${modeLabel} · ${fanSpeed} airflow` : 'System in standby'}
                  </p>
                </div>

                <div className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
                  acActive
                    ? 'border-white/[0.06] bg-white/[0.025] text-slate-400'
                    : 'border-white/10 bg-white/5 text-gray-400'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${acActive ? 'bg-slate-500' : 'bg-gray-500'}`} />
                  {acActive ? 'Running' : 'Standby'}
                </div>
              </div>

              <div className="ac-climate-field">
                <svg
                  viewBox="0 0 960 360"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  role="img"
                  aria-label={`Air conditioning airflow visualization, ${acActive ? modeLabel.toLowerCase() : 'air conditioner standby'}`}
                >
                  <defs>
                    <linearGradient id="ac-field-background" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="#18222e" />
                      <stop offset="100%" stopColor="#151e29" />
                    </linearGradient>
                    <radialGradient id="ac-field-aura">
                      <stop offset="0%" stopColor={airflowColor} stopOpacity="0.38" />
                      <stop offset="100%" stopColor={airflowColor} stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="ac-vortex-core">
                      <stop offset="0%" stopColor={airflowColor} stopOpacity="0.2" />
                      <stop offset="100%" stopColor={airflowColor} stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="ac-flow-spectrum" x1="0" x2="1">
                      <stop offset="0%" stopColor={airflowColor} />
                      <stop offset="52%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                    <linearGradient id="ac-field-grille" x1="0" x2="1">
                      <stop offset="0%" stopColor="#263442" />
                      <stop offset="100%" stopColor="#1c2936" />
                    </linearGradient>
                    <filter id="ac-flow-glow" x="-20%" y="-35%" width="140%" height="170%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <rect width="960" height="360" fill="url(#ac-field-background)" />
                  <ellipse cx="560" cy="180" rx="390" ry="210" fill="url(#ac-field-aura)" opacity={acActive ? 0.95 : 0.25} />
                  <path d="M282 68C450 26 652 36 884 104M280 292C482 334 690 316 918 244" fill="none" stroke="#8da0af" strokeWidth="1" opacity="0.07" />
                  <path d="M302 86C476 54 658 64 850 122M300 274C488 304 680 286 878 226" fill="none" stroke="#8da0af" strokeWidth="1" opacity="0.06" />

                  <g className={acActive ? 'ac-vortex-active' : ''} fill="none" stroke="url(#ac-flow-spectrum)" strokeWidth="1.5">
                    <ellipse className="ac-vortex-orbit ac-vortex-orbit-one" cx="640" cy="180" rx="197" ry="107" strokeDasharray="3 14" />
                    <ellipse className="ac-vortex-orbit ac-vortex-orbit-two" cx="640" cy="180" rx="147" ry="77" strokeDasharray="2 12" />
                    <ellipse className="ac-vortex-orbit ac-vortex-orbit-three" cx="640" cy="180" rx="95" ry="48" strokeDasharray="1 10" />
                  </g>

                  <g className={`ac-vent-shell ${acActive ? 'ac-vent-active' : ''}`}>
                    <rect x="142" y="91" width="220" height="82" rx="24" fill="url(#ac-field-grille)" stroke={acActive ? airflowColor : '#354250'} strokeOpacity={acActive ? 0.4 : 1} strokeWidth="1.5" />
                    <rect x="154" y="101" width="196" height="60" rx="17" fill="#17212c" stroke="#2b3744" />
                    <path d="M174 119H318M174 130H305M174 141H292" stroke={airflowColor} strokeWidth="3" strokeLinecap="round" opacity={acActive ? 0.4 : 0.18} />
                    <g className={acActive ? 'ac-vent-louver-moving' : ''}>
                      <path d="M169 151C218 157 276 157 333 151" fill="none" stroke={airflowColor} strokeWidth="5" strokeLinecap="round" opacity={acActive ? 0.68 : 0.24} />
                    </g>
                    <circle cx="331" cy="112" r="3.5" fill={acActive ? airflowColor : '#596575'} />
                  </g>

                  <g className={`ac-flow-field ${acActive ? 'ac-flow-field-active' : ''}`} fill="none" stroke="url(#ac-flow-spectrum)" strokeLinecap="round">
                    {[
                      'M 352 126 C 425 79 510 74 588 108 C 666 142 715 196 676 243 C 636 290 546 277 506 231 C 465 185 509 133 572 140 C 621 145 650 181 634 208',
                      'M 352 141 C 449 112 520 109 594 135 C 658 158 690 194 652 225 C 621 251 563 236 548 205 C 533 174 560 158 591 168',
                      'M 352 158 C 450 224 526 272 641 257 C 747 242 807 178 775 126 C 744 76 661 72 612 91',
                    ].map((path, stream) => {
                      return (
                        <path
                          key={stream}
                          d={path}
                          strokeWidth="2.75"
                          strokeDasharray="4 13"
                          className="ac-field-stream"
                          filter="url(#ac-flow-glow)"
                          style={{ '--stream-opacity': stream === 1 ? 0.62 : 0.46, animationDelay: `${stream * -0.65}s` }}
                        />
                      )
                    })}
                    <circle cx="640" cy="180" r="52" fill="url(#ac-vortex-core)" stroke="none" />
                  </g>
                </svg>

                <div className="pointer-events-none absolute left-[66.7%] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Room
                  </p>
                  <p className="mt-1 text-2xl font-semibold leading-none text-white">
                    {device.roomTemperature ?? '--'}<span className="ml-0.5 text-sm font-medium text-cyan-200">°</span>
                  </p>
                </div>

                <div className="absolute bottom-4 right-5 grid justify-items-end gap-1 text-[10px] text-slate-500">
                  <span>Target <strong className="font-medium text-slate-400">{targetTemp}°</strong></span>
                  <span>{acActive ? modeLabel : 'Standby'} <span className="px-1 text-slate-700">·</span> {device.powerConsumption ?? 0} kW</span>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-3 text-xs sm:px-7">
                <span className="flex items-center gap-2 text-slate-400">
                  <Wind size={14} className="text-slate-500" style={{ color: acActive ? airflowColor : undefined }} />
                  {acActive ? `${fanSpeed} airflow` : 'Airflow paused'}
                </span>
                <span className="text-slate-500">{modeLabel}</span>
              </div>
            </section>

            {/* AC CONTROLS */}
            <section className="rounded-3xl border border-line bg-gradient-to-br from-[#172438] to-[#101827] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                    Settings
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Climate control</h3>
                </div>
                <button
                  disabled={offline}
                  onClick={() => updateAC({ isOn: !device.isOn })}
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition disabled:opacity-40 ${
                    device.isOn
                      ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                      : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                  }`}
                  aria-label={device.isOn ? 'Turn AC off' : 'Turn AC on'}
                >
                  <Power size={21} />
                </button>
              </div>

              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-slate-300">Temperature</label>
                  <span className="text-xl font-semibold text-cyan-300">{targetTemp}°C</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="30"
                  value={targetTemp}
                  disabled={offline || !device.isOn}
                  onChange={(e) => updateAC({ targetTemperature: Number(e.target.value) })}
                  className="mt-4 w-full accent-cyan-400 disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>16°C</span>
                  <span>30°C</span>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-200">Fan speed</p>
                  <Fan size={16} className="text-cyan-400" />
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {['low', 'medium', 'high', 'auto'].map((speed) => (
                    <button
                      key={speed}
                      disabled={offline || !device.isOn}
                      onClick={() => updateAC({ fanSpeed: speed })}
                      className={`rounded-xl border py-3 text-[11px] capitalize transition disabled:opacity-40 ${
                        fanSpeed === speed
                          ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <p className="text-sm font-medium text-slate-200">Operating mode</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    { value: 'cool', label: 'Cool', icon: Snowflake },
                    { value: 'dry', label: 'Dry', icon: Droplets },
                    { value: 'fan', label: 'Fan', icon: Wind },
                    { value: 'auto', label: 'Auto', icon: Fan },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.value}
                        disabled={offline || !device.isOn}
                        onClick={() => updateAC({ mode: item.value })}
                        className={`flex items-center gap-2 rounded-xl border p-3 text-sm transition disabled:opacity-40 ${
                          mode === item.value
                            ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                            : 'border-white/5 bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon size={16} />
                        {item.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {offline && (
                <p className="mt-5 text-xs text-red-400">
                  This device is offline. Controls are disabled.
                </p>
              )}
            </section>
          </div>

          {/* AC STATUS */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <MetricCard icon={Thermometer} label="Room temperature" value={`${device.roomTemperature ?? '--'}°C`} color="text-cyan-400" />
            <MetricCard icon={Droplets} label="Humidity" value={`${device.roomHumidity ?? '--'}%`} color="text-blue-400" />
            <MetricCard icon={Zap} label="Power consumption" value={`${device.powerConsumption ?? 0} kW`} color="text-amber-400" />
          </div>
        </div>
      )}

      {/* LIGHT */}
      {isLight && (
        <div className="mt-6">
          <div className="grid items-stretch gap-4 xl:grid-cols-[1.3fr_0.9fr]">

            {/* LIGHT VISUALIZATION */}
            <section className="relative min-h-[410px] overflow-hidden rounded-3xl border border-amber-400/10 bg-[#17151c]">
              <div
                className="pointer-events-none absolute inset-0 transition-all duration-700"
                style={{
                  background: device.isOn
                    ? `radial-gradient(ellipse at 50% 55%, rgba(255,190,75,${brightness / 250}) 0%, rgba(255,150,40,${brightness / 800}) 40%, transparent 75%)`
                    : 'transparent',
                }}
              />

              <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-[100px]" />

              <div className="relative flex items-start justify-between p-5 sm:p-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Ambient studio
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Smart lighting</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {device.isOn ? 'Ambient illumination active' : 'Light is switched off'}
                  </p>
                </div>
                <div className={`rounded-full border px-3 py-2 text-xs ${
                  device.isOn
                    ? 'border-amber-400/20 bg-amber-400/10 text-amber-300'
                    : 'border-white/10 bg-white/5 text-gray-400'
                }`}>
                  {device.isOn ? '● Illuminating' : '○ Standby'}
                </div>
              </div>

              {/* GLOWING LIGHT */}
              <div className="relative mx-auto flex h-[280px] max-w-md items-center justify-center">
                <div
                  className="absolute h-52 w-52 rounded-full blur-[65px] transition-all duration-700"
                  style={{
                    background: device.isOn
                      ? `rgba(255,193,92,${brightness / 180})`
                      : 'transparent',
                  }}
                />

                <div className="relative z-10 flex flex-col items-center">
                  <svg viewBox="0 0 180 240" className="w-40 overflow-visible sm:w-48">
                    <defs>
                      <radialGradient id="bulbGlow">
                        <stop offset="0%" stopColor="#fffde7" />
                        <stop offset="55%" stopColor="#ffe5a1" />
                        <stop offset="100%" stopColor="#d69a42" />
                      </radialGradient>
                    </defs>

                    <path
                      d="M90 12 C43 12 24 47 35 84 C40 104 60 116 65 145 L115 145 C120 116 140 104 145 84 C156 47 137 12 90 12Z"
                      fill={device.isOn ? 'url(#bulbGlow)' : '#42414a'}
                      stroke={device.isOn ? '#ffe6ad' : '#77717a'}
                      strokeWidth="3"
                      style={{
                        filter: device.isOn
                          ? `drop-shadow(0 0 ${brightness / 2}px rgba(255,197,91,0.9))`
                          : 'none',
                        transition: 'all 600ms ease',
                      }}
                    />

                    <path d="M66 145 H114 L109 165 H71Z" fill="#8b7960" />
                    <path d="M71 165 H109 L105 183 H75Z" fill="#6d6255" />
                    <path d="M76 183 H104 L100 195 H80Z" fill="#a18a6a" />
                    <path d="M81 197 H99" stroke="#d4b98d" strokeWidth="3" strokeLinecap="round" />

                    <path d="M70 54 Q90 35 110 54" stroke="white" strokeOpacity=".45" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M90 65 V125" stroke="white" strokeOpacity=".25" strokeWidth="2" />
                  </svg>

                  <p className={`mt-3 text-sm font-medium ${device.isOn ? 'text-amber-200' : 'text-slate-500'}`}>
                    {device.isOn ? 'Light is glowing' : 'No light output'}
                  </p>
                </div>
              </div>

              <div className="relative flex items-center justify-between border-t border-white/5 px-6 py-4">
                <span className="text-xs text-slate-400">Current brightness</span>
                <span className="text-xl font-semibold text-amber-300">
                  {device.isOn ? brightness : 0}%
                </span>
              </div>
            </section>

            {/* LIGHT CONTROLS */}
            <section className="rounded-3xl border border-line bg-gradient-to-br from-[#272333] to-[#17151e] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Settings
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Light control</h3>
                </div>

                <button
                  disabled={offline}
                  onClick={() => onToggle(device.id)}
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition disabled:opacity-40 ${
                    device.isOn
                      ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                  aria-label={device.isOn ? 'Turn light off' : 'Turn light on'}
                >
                  <Power size={21} />
                </button>
              </div>

              <div className="mt-9">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-slate-300">Brightness</label>
                  <span className="text-2xl font-semibold text-amber-300">{brightness}%</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={device.brightness ?? 0}
                  disabled={offline || !device.isOn}
                  onChange={(e) => onBrightness(device.id, Number(e.target.value))}
                  className="mt-6 w-full accent-amber-400 disabled:opacity-40"
                />

                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Dim</span>
                  <span>Maximum brightness</span>
                </div>
              </div>

              <div className="mt-9 grid grid-cols-3 gap-2">
                {[25, 50, 100].map((level) => (
                  <button
                    key={level}
                    disabled={offline || !device.isOn}
                    onClick={() => onBrightness(device.id, level)}
                    className={`rounded-xl border py-3 text-xs transition disabled:opacity-40 ${
                      device.brightness === level
                        ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
                        : 'border-white/5 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {level}%
                  </button>
                ))}
              </div>

              <div className="mt-10 rounded-2xl border border-amber-300/10 bg-amber-300/5 p-4">
                <div className="flex items-center gap-3">
                  <Sun size={22} className="text-amber-300" />
                  <div>
                    <p className="text-sm font-medium text-white">Ambient lighting</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {device.isOn
                        ? `Illumination set to ${brightness}%`
                        : 'Turn on the light to illuminate the room'}
                    </p>
                  </div>
                </div>
              </div>

              {offline && (
                <p className="mt-5 text-xs text-red-400">
                  This device is offline. Controls are disabled.
                </p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* SENSOR */}
      {device.type === 'sensor' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard icon={Thermometer} label="Temperature" value={`${device.temperature ?? '--'}°C`} color="text-cyan-400" />
          <MetricCard icon={Droplets} label="Humidity" value={`${device.humidity ?? '--'}%`} color="text-blue-400" />
          <MetricCard icon={Clock} label="Last updated" value={timeAgo(device.lastUpdated)} color="text-amber-400" />
        </div>
      )}

      {/* SHADE */}
      {device.type === 'shade' && (
        <div className="mt-6">
          <div className="grid items-stretch gap-4 xl:grid-cols-[1.3fr_0.9fr]">

            {/* WINDOW VISUALIZATION */}
            <section className="relative min-h-[410px] overflow-hidden rounded-3xl border border-sky-400/10 bg-[#101c2b]">
              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/10 blur-[100px]" />

              <div className="relative flex items-start justify-between p-5 sm:p-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
                    Natural environment
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Smart window</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {position === 0
                      ? 'Privacy mode activated'
                      : position === 100
                        ? 'Maximum natural light'
                        : 'Adjusting natural light'}
                  </p>
                </div>

                <div className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-2 text-xs text-sky-300">
                  {position}% open
                </div>
              </div>

              {/* WINDOW */}
              <div className="relative mx-auto mt-5 w-[75%] max-w-[340px]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-[8px] border-[#687b8d] bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 shadow-[0_15px_60px_rgba(56,189,248,0.12)]">

                  {/* Outdoor scenery */}
                  <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100" />
                  <div className="absolute right-8 top-5 h-10 w-10 rounded-full bg-amber-300 shadow-[0_0_35px_12px_rgba(251,191,36,0.5)]" />

                  <div className="absolute bottom-0 left-0 h-[38%] w-full bg-gradient-to-t from-emerald-700 to-emerald-400">
                    <div className="absolute -top-5 left-0 h-10 w-full rounded-[50%] bg-emerald-500" />
                    <div className="absolute -top-2 right-0 h-8 w-2/3 rounded-[50%] bg-emerald-600" />
                  </div>

                  {/* Sunlight rays */}
                  <div
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                      opacity: position / 100,
                      background: 'linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.35) 50%, transparent 80%)',
                    }}
                  />

                  {/* Blind assembly */}
                  <div
                    className="absolute left-0 top-0 z-10 w-full overflow-hidden transition-all duration-700 ease-in-out"
                    style={{
                      height: `${100 - position}%`,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-300 to-slate-500">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <div
                          key={i}
                          className="relative h-[8.34%] border-b border-slate-600/50 bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 shadow-sm"
                        >
                          <div className="absolute inset-x-0 top-0 h-px bg-white/60" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Window frame */}
                  <div className="pointer-events-none absolute inset-0 z-20">
                    <div className="absolute bottom-0 left-1/2 top-0 w-2 -translate-x-1/2 bg-[#687b8d]" />
                    <div className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 bg-[#687b8d]" />
                  </div>
                </div>

                {/* Window sill */}
                <div className="h-3 rounded-b-lg bg-gradient-to-b from-slate-400 to-slate-600 shadow-lg" />
              </div>

              {/* Visual status */}
              <div className="relative mt-8 flex items-center justify-center gap-3 pb-6">
                <Sun size={19} className="text-amber-300" />
                <span className="text-sm text-slate-300">
                  {position === 0
                    ? 'Room protected from sunlight'
                    : position === 100
                      ? 'Natural light fully entering'
                      : 'Natural light partially entering'}
                </span>
              </div>
            </section>

            {/* SHADE SETTINGS */}
            <section className="rounded-3xl border border-line bg-gradient-to-br from-[#172438] to-[#101827] p-5 sm:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
                  Settings
                </p>
                <h3 className="mt-1 text-lg font-semibold text-white">Blind control</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Manage your window position
                </p>
              </div>

              <div className="mt-9">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-slate-300">Opening level</label>
                  <span className="text-2xl font-semibold text-sky-300">
                    {position}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={position}
                  disabled={offline}
                  onChange={(e) => onPosition(device.id, Number(e.target.value))}
                  className="mt-6 w-full accent-sky-400 disabled:opacity-40"
                />

                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Closed</span>
                  <span>Fully open</span>
                </div>
              </div>

              <div className="mt-9">
                <p className="text-sm font-medium text-slate-200">Quick positions</p>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { value: 0, label: 'Close' },
                    { value: 50, label: 'Half' },
                    { value: 100, label: 'Open' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      disabled={offline}
                      onClick={() => onPosition(device.id, item.value)}
                      className={`rounded-xl border py-3 text-xs transition disabled:opacity-40 ${
                        position === item.value
                          ? 'border-sky-400/40 bg-sky-400/10 text-sky-300'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-9 rounded-2xl border border-sky-300/10 bg-sky-300/5 p-4">
                <div className="flex items-center gap-3">
                  <Sun size={22} className="text-amber-300" />
                  <div>
                    <p className="text-sm font-medium text-white">Sunlight control</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {position === 0
                        ? 'Privacy and shade enabled'
                        : position === 100
                          ? 'Maximum daylight exposure'
                          : 'Balanced privacy and daylight'}
                    </p>
                  </div>
                </div>
              </div>

              {offline && (
                <p className="mt-5 text-xs text-red-400">
                  This device is offline. Controls are disabled.
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{label}</p>
        <Icon size={19} className={color} />
      </div>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
    </div>
  )
}

export default DeviceDetail