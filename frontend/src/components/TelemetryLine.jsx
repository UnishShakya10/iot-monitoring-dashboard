
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { chartDomain } from '../utils/helpers'

function CustomTooltip({ active, payload, label, unit, name, color }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs text-slate-400">{label}</p>
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm text-slate-300">{name}</span>
        <span className="ml-auto text-sm font-bold text-white">
          {payload[0].value}{unit}
        </span>
      </div>
    </div>
  )
}

function TelemetryLine({ data, dataKey, name, unit, color }) {
  const gradientId = `${dataKey}-gradient`

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.18} />
            <stop offset="75%" stopColor={color} stopOpacity={0.05} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid
          stroke="#263449"
          strokeDasharray="4 6"
          vertical={false}
        />

        <XAxis
          dataKey="time"
          stroke="#64748b"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          minTickGap={25}
        />

        <YAxis
          stroke="#64748b"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={42}
          domain={chartDomain}
        />

        <Tooltip
          cursor={{ stroke: '#64748b', strokeDasharray: '4 4' }}
          content={
            <CustomTooltip
              unit={unit}
              name={name}
              color={color}
            />
          }
        />

        <Area
          type="monotoneX"
          dataKey={dataKey}
          name={name}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{
            r: 5.5,
            fill: color,
            stroke: '#fff',
            strokeWidth: 2,
          }}
          connectNulls
          isAnimationActive
          animationDuration={1100}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default TelemetryLine
