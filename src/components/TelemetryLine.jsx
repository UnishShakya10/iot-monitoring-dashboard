import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { tooltipStyle, chartDomain } from '../utils/helpers'

function TelemetryLine({ data, dataKey, name, unit, color }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid stroke="#263449" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="time" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#6b7280"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={40}
          domain={chartDomain}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          labelStyle={{ color: '#9ca3af' }}
          formatter={(value, itemName) => [value + unit, itemName]}
        />
        <Line
          type="monotone"
          dataKey={dataKey}
          name={name}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default TelemetryLine