import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatDateOnly } from '@/features/vaccinations/shared/records'
import { sortWeightsAsc } from '../schemas'
import { weightStrings as t } from '../strings'
import type { WeightLog } from '../api'

/** Default export so WeightsTab can React.lazy it (keeps recharts out of the initial bundle). */
export default function WeightChart({ logs }: { logs: WeightLog[] }) {
  const data = sortWeightsAsc(logs).map((l) => ({ date: l.measured_on, kg: l.weight_kg }))
  const kgs = data.map((d) => d.kg)
  const label = t.chart.label(
    data.length,
    formatDateOnly(data[0].date),
    formatDateOnly(data[data.length - 1].date),
    t.kg(Math.min(...kgs)),
    t.kg(Math.max(...kgs)),
  )
  return (
    // role=img hides the SVG internals from AT; the list below is the accessible alternative.
    <div role="img" aria-label={label} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => formatDateOnly(d)}
            minTickGap={24}
            fontSize={12}
          />
          <YAxis unit=" kg" domain={['auto', 'auto']} width={64} fontSize={12} />
          <Tooltip
            labelFormatter={(d) => formatDateOnly(String(d))}
            formatter={(v) => [t.kg(Number(v)), t.fields.weight_kg]}
          />
          <Line
            type="monotone"
            dataKey="kg"
            stroke="currentColor"
            strokeWidth={2}
            dot
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
