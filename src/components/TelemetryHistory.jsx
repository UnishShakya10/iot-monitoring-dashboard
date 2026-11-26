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
import { tooltipStyle, chartDomain } from '../utils/helpers'

function TelemetryHistory({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="humFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid stroke="#263449" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="time" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          yAxisId="temp"
          stroke="#6b7280"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={36}
          domain={chartDomain}
        />
        <YAxis
          yAxisId="hum"
          orientation="right"
          stroke="#6b7280"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={36}
          domain={chartDomain}
        />
        <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#9ca3af' }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />

        <Area
          yAxisId="temp"
          type="monotone"
          dataKey="temperature"
          name="Temperature (°C)"
          stroke="#22D3EE"
          strokeWidth={2}
          fill="url(#tempFill)"
        />
        <Area
          yAxisId="hum"
          type="monotone"
          dataKey="humidity"
          name="Humidity (%)"
          stroke="#3B82F6"
          strokeWidth={2}
          fill="url(#humFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default TelemetryHistory