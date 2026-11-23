import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  IconAlertTriangle,
  IconChartLine,
  IconCircleCheck,
  IconClock,
  IconCurrencyTaka,
  IconPackage,
  IconPlus,
  IconShoppingCart,
  IconUsers,
} from '@tabler/icons-react'
import { money, num } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { ChartCard } from '@/features/erp/components/charts'
import {
  DateRangeFilter,
  type RangePreset,
} from '@/features/erp/components/date-range-filter'
import {
  MiniTable,
  ReportActions,
  StatGrid,
} from '@/features/erp/components/generic-pages'
import { PageShell } from '@/features/erp/components/page-shell'
import * as m from '@/features/erp/data/mock'
import { c, rows, sum } from '@/features/erp/registry/helpers'
import type { ChartSpec, DashboardSpec } from '@/features/erp/types'

const last = m.monthly[m.monthly.length - 1]
const prev = m.monthly[m.monthly.length - 2]
const delta = (a: number, b: number) => Math.round(((a - b) / b) * 1000) / 10

const stats: DashboardSpec['stats'] = [
  {
    title: 'Total Revenue',
    value: money(last.revenue, { compact: true }),
    icon: IconCurrencyTaka,
    change: delta(last.revenue, prev.revenue),
    caption: 'vs last month',
  },
  {
    title: 'Total Orders',
    value: num(last.orders),
    icon: IconShoppingCart,
    change: delta(last.orders, prev.orders),
    caption: 'vs last month',
  },
  {
    title: 'Total Products',
    value: num(m.products.length),
    icon: IconPackage,
    caption: `${m.products.filter((p) => p.status === 'Active').length} active`,
  },
  {
    title: 'Total Customers',
    value: num(m.customers.length * 152),
    icon: IconUsers,
    change: 5.3,
    caption: 'vs last month',
  },
  {
    title: 'Pending Orders',
    value: num(m.orders.filter((o) => o.status === 'Pending').length),
    icon: IconClock,
    tone: 'warning',
    caption: 'need confirmation',
  },
  {
    title: 'Completed Orders',
    value: num(m.orders.filter((o) => o.status === 'Delivered').length),
    icon: IconCircleCheck,
    tone: 'success',
    change: 6.1,
  },
  {
    title: 'Low Stock Products',
    value: num(m.products.filter((p) => p.stockStatus !== 'In Stock').length),
    icon: IconAlertTriangle,
    tone: 'danger',
    caption: 'at or below minimum',
  },
  {
    title: 'Total Profit',
    value: money(last.profit, { compact: true }),
    icon: IconChartLine,
    change: delta(last.profit, prev.profit),
    caption: 'after all costs',
  },
]

const charts: ChartSpec[] = [
  {
    title: 'Sales Overview',
    description: 'Daily sales, last 30 days',
    type: 'area',
    data: m.daily30,
    x: 'date',
    series: [{ key: 'revenue', label: 'Sales' }],
    format: 'money',
    span: 2,
  },
  {
    title: 'Order Status Distribution',
    type: 'donut',
    data: m
      .countBy(m.orders, 'status')
      .map((d) => ({ status: d.name, orders: d.value })),
    x: 'status',
    series: [{ key: 'orders', label: 'Orders' }],
  },
  {
    title: 'Revenue Statistics',
    description: 'Revenue vs net profit',
    type: 'area',
    data: m.monthly,
    x: 'month',
    series: [
      { key: 'revenue', label: 'Revenue' },
      { key: 'profit', label: 'Net profit' },
    ],
    format: 'money',
    span: 2,
  },
  {
    title: 'Payment Method Statistics',
    type: 'donut',
    data: m
      .sumBy(m.orders, 'method', 'total')
      .map((d) => ({ method: d.name, total: d.value })),
    x: 'method',
    series: [{ key: 'total', label: 'Revenue' }],
    format: 'money',
  },
  {
    title: 'Monthly Orders',
    type: 'bar',
    data: m.monthly,
    x: 'month',
    series: [{ key: 'orders', label: 'Orders' }],
  },
  {
    title: 'Weekly Sales',
    type: 'bar',
    data: m.weekly,
    x: 'day',
    series: [
      { key: 'thisWeek', label: 'This week' },
      { key: 'lastWeek', label: 'Last week' },
    ],
    format: 'money',
  },
  {
    title: 'Customer Growth',
    type: 'line',
    data: m.monthly,
    x: 'month',
    series: [{ key: 'newCustomers', label: 'New customers' }],
  },
  {
    title: 'Product Performance',
    description: 'Top products by revenue',
    type: 'hbar',
    data: [...m.products]
      .sort((a, b) => b.sold * b.price - a.sold * a.price)
      .slice(0, 6)
      .map((p) => ({ product: p.name, revenue: p.sold * p.price })),
    x: 'product',
    series: [{ key: 'revenue', label: 'Revenue' }],
    format: 'money',
    span: 3,
  },
]

const reportSpec: DashboardSpec = {
  kind: 'dashboard',
  title: 'Dashboard',
  description: '',
  stats,
  charts,
}

export default function Dashboard() {
  const [range, setRange] = useState<RangePreset>('This Month')
  return (
    <PageShell
      title='Dashboard'
      description="Welcome back, Ayesha — here's what's happening with your store."
      actions={
        <>
          <ReportActions spec={reportSpec} />
          <Button asChild className='rounded-xl'>
            <Link to={'/catalog/new' as '/'}>
              <IconPlus /> Add Product
            </Link>
          </Button>
        </>
      }
    >
      <div
        className='flex flex-wrap items-center justify-between gap-3'
        data-print-hide
      >
        <DateRangeFilter value={range} onChange={setRange} />
        <p className='text-muted-foreground text-xs'>
          Showing: <span className='text-foreground font-medium'>{range}</span>{' '}
          · updated 2 min ago
        </p>
      </div>

      <StatGrid stats={stats} />

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5'>
        {charts.map((spec) => (
          <ChartCard key={spec.title} spec={spec} />
        ))}

        <MiniTable
          spec={{
            title: 'Recent Orders',
            href: '/orders/all',
            span: 2,
            rows: rows(m.orders.slice(0, 6)),
            columns: [
              c('id', 'Order', 'strong'),
              c('customer', 'Customer', 'person'),
              c('date', 'Date', 'date', { hideOnMobile: true }),
              c('method', 'Payment', 'text', { hideOnMobile: true }),
              c('total', 'Total', 'money', { align: 'right' }),
              c('status', 'Status', 'status'),
            ],
          }}
        />
        <MiniTable
          spec={{
            title: 'Best Selling Products',
            href: '/analytics/products',
            rows: rows(
              [...m.products].sort((a, b) => b.sold - a.sold).slice(0, 6)
            ),
            columns: [
              c('name', 'Product', 'product'),
              c('sold', 'Sold', 'number', { align: 'right' }),
            ],
          }}
        />
        <MiniTable
          spec={{
            title: 'Low Stock Products',
            href: '/inventory/low-stock',
            rows: rows(
              m.products.filter((p) => p.stockStatus !== 'In Stock').slice(0, 6)
            ),
            columns: [
              c('name', 'Product', 'product'),
              c('stock', 'Stock', 'number', { align: 'right' }),
              c('stockStatus', 'Status', 'status'),
            ],
          }}
        />
        <MiniTable
          spec={{
            title: 'Recent Customers',
            href: '/customers/all',
            rows: rows(
              [...m.customers]
                .sort((a, b) => (a.joined < b.joined ? 1 : -1))
                .slice(0, 6)
            ),
            columns: [
              c('name', 'Customer', 'person'),
              c('city', 'City', 'text', { hideOnMobile: true }),
              c('group', 'Group', 'status'),
            ],
          }}
        />
        <MiniTable
          spec={{
            title: 'Recent Transactions',
            href: '/payments/transactions',
            rows: rows(m.transactions.slice(0, 6)),
            columns: [
              c('order', 'Order', 'strong'),
              c('method', 'Method', 'text', { hideOnMobile: true }),
              c('amount', 'Amount', 'money', { align: 'right' }),
              c('status', 'Status', 'status'),
            ],
          }}
        />
      </div>
      <p className='text-muted-foreground text-center text-xs'>
        Total revenue this year: {money(sum(m.monthly, (x) => x.revenue))} ·
        Demo data — connect APIs to go live.
      </p>
    </PageShell>
  )
}
