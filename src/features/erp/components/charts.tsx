import { useState } from 'react'
import { IconChartBar, IconTable } from '@tabler/icons-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { money, num } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/section-card'
import type { ChartSpec } from '../types'

/** Validated categorical order (light + dark) — assigned by series index, never cycled. */
const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]
const MAX_SLICES = 5

const axis = {
  tickLine: false,
  axisLine: false,
  fontSize: 11,
  tick: { fill: 'var(--muted-foreground)' },
} as const

function fmt(format: ChartSpec['format'], v: number, compact = false) {
  return format === 'money' ? money(v, { compact }) : num(v, { compact })
}

function ChartTooltip({
  active,
  payload,
  label,
  format,
}: TooltipProps<number, string> & { format: ChartSpec['format'] }) {
  if (!active || !payload?.length) return null
  return (
    <div className='bg-popover text-popover-foreground min-w-36 rounded-lg border px-3 py-2 text-xs shadow-lg'>
      {label !== undefined && (
        <p className='text-muted-foreground mb-1.5'>{label}</p>
      )}
      {payload.map((p) => (
        <p
          key={String(p.dataKey ?? p.name)}
          className='flex items-center gap-2'
        >
          <span
            className='size-2 rounded-sm'
            style={{ background: (p.payload?.fill as string) ?? p.color }}
          />
          <span className='text-muted-foreground'>{p.name}</span>
          <span className='ml-auto pl-3 font-medium tabular-nums'>
            {fmt(format, Number(p.value))}
          </span>
        </p>
      ))}
    </div>
  )
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className='flex flex-wrap gap-x-4 gap-y-1.5 text-xs'>
      {items.map((i) => (
        <li
          key={i.label}
          className='text-muted-foreground flex items-center gap-1.5'
        >
          <span
            className='size-2.5 rounded-sm'
            style={{ background: i.color }}
          />
          {i.label}
        </li>
      ))}
    </ul>
  )
}

function DonutBody({ spec }: { spec: ChartSpec }) {
  const key = spec.series[0].key
  const sorted = [...spec.data].sort((a, b) => Number(b[key]) - Number(a[key]))
  const head = sorted.slice(0, MAX_SLICES - 1)
  const rest = sorted.slice(MAX_SLICES - 1)
  const slices =
    rest.length > 1
      ? [
          ...head,
          {
            [spec.x]: 'Other',
            [key]: rest.reduce((s, r) => s + Number(r[key]), 0),
          },
        ]
      : sorted
  const total = slices.reduce((s, r) => s + Number(r[key]), 0)
  const data = slices.map((r, i) => ({
    name: String(r[spec.x]),
    value: Number(r[key]),
    fill: COLORS[i],
  }))
  return (
    <div className='flex flex-col items-center gap-4 sm:flex-row lg:flex-col 2xl:flex-row'>
      <div className='relative size-44 shrink-0'>
        <ResponsiveContainer width='100%' height='100%'>
          <PieChart>
            <Pie
              data={data}
              dataKey='value'
              nameKey='name'
              innerRadius='68%'
              outerRadius='100%'
              paddingAngle={2}
              isAnimationActive={false}
              stroke='var(--card)'
              strokeWidth={2}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.fill} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip format={spec.format} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
          <span className='text-lg font-semibold tabular-nums'>
            {fmt(spec.format, total, true)}
          </span>
          <span className='text-muted-foreground text-[11px]'>Total</span>
        </div>
      </div>
      <ul className='w-full min-w-0 space-y-2 text-sm'>
        {data.map((d) => (
          <li key={d.name} className='flex items-center gap-2'>
            <span
              className='size-2.5 shrink-0 rounded-sm'
              style={{ background: d.fill }}
            />
            <span className='truncate'>{d.name}</span>
            <span className='text-muted-foreground ml-auto pl-2 text-xs tabular-nums'>
              {Math.round((d.value / (total || 1)) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CartesianBody({ spec }: { spec: ChartSpec }) {
  const common = {
    data: spec.data,
    margin: { top: 4, right: 4, left: -6, bottom: 0 },
  }
  const grid = (
    <CartesianGrid
      vertical={false}
      stroke='var(--chart-grid)'
      strokeDasharray='4 4'
    />
  )
  const yAxis = (
    <YAxis
      {...axis}
      width={52}
      tickFormatter={(v) => fmt(spec.format, v, true)}
    />
  )
  const xAxis = (
    <XAxis dataKey={spec.x} {...axis} tickMargin={8} minTickGap={12} />
  )
  const tip = <ChartTooltip format={spec.format} />

  if (spec.type === 'hbar') {
    return (
      <ResponsiveContainer
        width='100%'
        height={Math.max(200, spec.data.length * 38)}
      >
        <BarChart
          {...common}
          layout='vertical'
          margin={{ top: 0, right: 8, left: 8, bottom: 0 }}
        >
          <CartesianGrid
            horizontal={false}
            stroke='var(--chart-grid)'
            strokeDasharray='4 4'
          />
          <XAxis
            type='number'
            {...axis}
            tickFormatter={(v) => fmt(spec.format, v, true)}
          />
          <YAxis type='category' dataKey={spec.x} {...axis} width={120} />
          <Tooltip cursor={{ fill: 'var(--muted)' }} content={tip} />
          {spec.series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              fill={COLORS[i]}
              radius={[0, 4, 4, 0]}
              maxBarSize={18}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    )
  }
  if (spec.type === 'area') {
    return (
      <ResponsiveContainer width='100%' height={260}>
        <AreaChart {...common}>
          <defs>
            {spec.series.map((s, i) => (
              <linearGradient
                key={s.key}
                id={`g-${s.key}`}
                x1='0'
                y1='0'
                x2='0'
                y2='1'
              >
                <stop offset='0%' stopColor={COLORS[i]} stopOpacity={0.22} />
                <stop offset='100%' stopColor={COLORS[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {grid}
          {xAxis}
          {yAxis}
          <Tooltip cursor={{ stroke: 'var(--border)' }} content={tip} />
          {spec.series.map((s, i) => (
            <Area
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.label}
              stroke={COLORS[i]}
              strokeWidth={2}
              fill={`url(#g-${s.key})`}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    )
  }
  if (spec.type === 'line') {
    return (
      <ResponsiveContainer width='100%' height={260}>
        <LineChart {...common}>
          {grid}
          {xAxis}
          {yAxis}
          <Tooltip cursor={{ stroke: 'var(--border)' }} content={tip} />
          {spec.series.map((s, i) => (
            <Line
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.label}
              stroke={COLORS[i]}
              strokeWidth={2}
              strokeDasharray={i > 0 ? '5 4' : undefined}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    )
  }
  const stacked = spec.type === 'stacked'
  return (
    <ResponsiveContainer width='100%' height={260}>
      <BarChart {...common} barGap={2} barCategoryGap='28%'>
        {grid}
        {xAxis}
        {yAxis}
        <Tooltip cursor={{ fill: 'var(--muted)', radius: 6 }} content={tip} />
        {spec.series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            fill={COLORS[i]}
            stackId={stacked ? 'a' : undefined}
            stroke={stacked ? 'var(--card)' : undefined}
            strokeWidth={stacked ? 1 : 0}
            radius={stacked && i < spec.series.length - 1 ? 0 : [4, 4, 0, 0]}
            maxBarSize={28}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

function DataView({ spec }: { spec: ChartSpec }) {
  return (
    <div className='max-h-[280px] overflow-auto rounded-lg border'>
      <table className='w-full text-sm'>
        <thead className='bg-muted/50 sticky top-0'>
          <tr>
            <th className='px-3 py-2 text-left font-medium'>{spec.x}</th>
            {spec.series.map((s) => (
              <th key={s.key} className='px-3 py-2 text-right font-medium'>
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spec.data.map((r) => (
            <tr key={String(r[spec.x])} className='border-t'>
              <td className='px-3 py-1.5'>{String(r[spec.x])}</td>
              {spec.series.map((s) => (
                <td key={s.key} className='px-3 py-1.5 text-right tabular-nums'>
                  {fmt(spec.format, Number(r[s.key]))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Chart card with legend, hover tooltips and an accessible "view as table" toggle. */
export function ChartCard({
  spec,
  className,
}: {
  spec: ChartSpec
  className?: string
}) {
  const [asTable, setAsTable] = useState(false)
  const showLegend = spec.type !== 'donut' && spec.series.length > 1
  return (
    <SectionCard
      title={spec.title}
      description={spec.description}
      className={cn(
        spec.span === 2 && 'lg:col-span-2',
        spec.span === 3 && 'lg:col-span-3',
        className
      )}
      action={
        <Button
          variant='ghost'
          size='icon'
          className='text-muted-foreground size-8'
          onClick={() => setAsTable((v) => !v)}
          aria-pressed={asTable}
          aria-label={asTable ? 'Show chart' : 'View as table'}
          title={asTable ? 'Show chart' : 'View as table'}
        >
          {asTable ? <IconChartBar /> : <IconTable />}
        </Button>
      }
    >
      {showLegend && !asTable && (
        <div className='mb-4'>
          <Legend
            items={spec.series.map((s, i) => ({
              label: s.label,
              color: COLORS[i],
            }))}
          />
        </div>
      )}
      {asTable ? (
        <DataView spec={spec} />
      ) : spec.type === 'donut' ? (
        <DonutBody spec={spec} />
      ) : (
        <CartesianBody spec={spec} />
      )}
    </SectionCard>
  )
}
