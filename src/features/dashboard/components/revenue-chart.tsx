import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { revenueSeries, type Period } from '../data/dashboard-data'
import { SectionCard } from './section-card'

type Metric = 'revenue' | 'orders'

const metricLabel: Record<Metric, string> = {
  revenue: 'Revenue',
  orders: 'Orders',
}

const fmt = (metric: Metric, v: number, compact = false) =>
  metric === 'revenue'
    ? compact
      ? `$${v / 1000}k`
      : `$${v.toLocaleString()}`
    : v.toLocaleString()

function ChartTooltip({
  active,
  payload,
  label,
  metric,
}: TooltipProps<number, string> & { metric: Metric }) {
  if (!active || !payload?.length) return null
  return (
    <div className='bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-xs shadow-lg'>
      <p className='text-muted-foreground mb-1'>{label}</p>
      <p className='flex items-center gap-2 font-medium'>
        <span className='bg-chart-1 size-2 rounded-sm' />
        {metricLabel[metric]}
        <span className='ml-3 tabular-nums'>
          {fmt(metric, Number(payload[0].value))}
        </span>
      </p>
    </div>
  )
}

export function RevenueChart() {
  const [period, setPeriod] = useState<Period>('this-year')
  const [metric, setMetric] = useState<Metric>('revenue')
  const [active, setActive] = useState<number | null>(null)
  const data = revenueSeries[period]

  const total = useMemo(
    () => data.reduce((s, d) => s + d[metric], 0),
    [data, metric]
  )

  return (
    <SectionCard
      title='Revenue Status'
      className='lg:col-span-2'
      action={
        <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
          <SelectTrigger
            className='h-9 w-[124px] rounded-lg'
            aria-label='Period'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align='end'>
            <SelectItem value='this-year'>This year</SelectItem>
            <SelectItem value='last-year'>Last year</SelectItem>
          </SelectContent>
        </Select>
      }
    >
      <div className='mb-5 flex flex-wrap items-end justify-between gap-3'>
        <div>
          <p className='text-muted-foreground text-xs'>
            Total {metricLabel[metric].toLowerCase()}
          </p>
          <p className='text-2xl font-semibold tracking-tight tabular-nums'>
            {fmt(metric, total)}
          </p>
        </div>
        <div
          role='tablist'
          aria-label='Metric'
          className='bg-muted inline-flex rounded-lg p-1'
        >
          {(Object.keys(metricLabel) as Metric[]).map((m) => (
            <button
              key={m}
              role='tab'
              aria-selected={metric === m}
              onClick={() => setMetric(m)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                metric === m
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {metricLabel[m]}
            </button>
          ))}
        </div>
      </div>

      <div className='h-[260px] sm:h-[300px]'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart
            data={data}
            margin={{ top: 4, right: 0, left: -8, bottom: 0 }}
            barCategoryGap='35%'
            onMouseMove={(s) =>
              setActive(
                typeof s?.activeTooltipIndex === 'number'
                  ? s.activeTooltipIndex
                  : null
              )
            }
            onMouseLeave={() => setActive(null)}
          >
            <CartesianGrid
              vertical={false}
              stroke='var(--chart-grid)'
              strokeDasharray='4 4'
            />
            <XAxis
              dataKey='month'
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              fontSize={11}
              tick={{ fill: 'var(--muted-foreground)' }}
              interval='preserveStartEnd'
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              fontSize={11}
              tick={{ fill: 'var(--muted-foreground)' }}
              tickFormatter={(v) => fmt(metric, v, true)}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)', radius: 6 }}
              content={<ChartTooltip metric={metric} />}
            />
            <Bar
              dataKey={metric}
              radius={[4, 4, 0, 0]}
              maxBarSize={26}
              animationDuration={600}
              shape={(props: unknown) => {
                const { x, y, width, height, index } = props as {
                  x: number
                  y: number
                  width: number
                  height: number
                  index: number
                }
                const r = Math.min(4, width / 2, height)
                const dim = active !== null && active !== index
                return (
                  <path
                    d={`M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`}
                    fill='var(--chart-1)'
                    opacity={dim ? 0.45 : 1}
                    style={{ transition: 'opacity 150ms' }}
                  />
                )
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  )
}
