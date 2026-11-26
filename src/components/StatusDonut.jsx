import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'
import { getStatus, tooltipStyle } from '../utils/helpers'

function StatusDonut({ devices }) {
  const counts = { online: 0, warning: 0, offline: 0 }
  devices.forEach((device) => {
    counts[getStatus(device)] += 1
  })

  const data = [
    { name: 'Online', value: counts.online, color: '#22C55E' },
    { name: 'Warning', value: counts.warning, color: '#F59E0B' },
    { name: 'Offline', value: counts.offline, color: '#EF4444' },
  ]

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="65%"
              outerRadius="90%"
              paddingAngle={3}
              stroke="none"
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#e5e7eb' }} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-2xl font-semibold text-white">{devices.length}</p>
            <p className="text-xs text-gray-500">devices</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {data.map((item) => (
          <span key={item.name} className="flex items-center gap-1.5 text-gray-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: item.color }}
            ></span>
            {item.name} {item.value}
          </span>
        ))}
      </div>
    </div>
  )
}

export default StatusDonut