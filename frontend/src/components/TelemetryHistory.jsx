
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { chartDomain } from '../utils/helpers'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-4 py-3 shadow-xl">
      <p className="mb-3 text-xs text-slate-400">{label}</p>

      <div className="space-y-2">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-slate-300">{item.name}</span>
            <span className="ml-4 text-sm font-bold text-white">
              {item.value}
              {item.dataKey === 'temperature' ? '°C' : '%'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TelemetryHistory({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 12, right: 4, left: -18, bottom: 0 }}
      >
        <defs>
          <linearGradient id="historyTempFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.18} />
            <stop offset="75%" stopColor="#22D3EE" stopOpacity={0.04} />
            <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
          </linearGradient>

          <linearGradient id="historyHumFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818CF8" stopOpacity={0.14} />
            <stop offset="75%" stopColor="#818CF8" stopOpacity={0.03} />
            <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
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
          yAxisId="temp"
          stroke="#64748b"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={42}
          domain={chartDomain}
        />

        <YAxis
          yAxisId="hum"
          orientation="right"
          stroke="#64748b"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={38}
          domain={chartDomain}
        />

        <Tooltip
          cursor={{ stroke: '#64748b', strokeDasharray: '4 4' }}
          content={<CustomTooltip />}
        />

        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{
            fontSize: '12px',
            color: '#94a3b8',
            paddingTop: '8px',
          }}
        />

        <Area
          yAxisId="temp"
          type="monotoneX"
          dataKey="temperature"
          name="Temperature"
          stroke="#22D3EE"
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="url(#historyTempFill)"
          dot={false}
          activeDot={{ r: 5.5, fill: '#22D3EE', stroke: '#fff', strokeWidth: 2 }}
          connectNulls
          isAnimationActive
          animationDuration={1100}
          animationEasing="ease-out"
        />

        <Area
          yAxisId="hum"
          type="monotoneX"
          dataKey="humidity"
          name="Humidity"
          stroke="#818CF8"
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="url(#historyHumFill)"
          dot={false}
          activeDot={{ r: 5.5, fill: '#818CF8', stroke: '#fff', strokeWidth: 2 }}
          connectNulls
          isAnimationActive
          animationDuration={1100}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default TelemetryHistory
