import {
  IconChartLine,
  IconCurrencyTaka,
  IconPackage,
  IconReceipt,
  IconShoppingCart,
  IconStar,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const rev = sum(m.monthly, (x) => x.revenue)
const profit = sum(m.monthly, (x) => x.profit)
const ordersYear = sum(m.monthly, (x) => x.orders)
const last = m.monthly[m.monthly.length - 1]
const prev = m.monthly[m.monthly.length - 2]
const delta = (a: number, b: number) => Math.round(((a - b) / b) * 1000) / 10

const topProducts = [...m.products].sort(
  (a, b) => b.sold * b.price - a.sold * a.price
)

export const analytics: SectionRegistry = {
  sales: {
    kind: 'dashboard',
    title: 'Sales Analytics',
    description: 'Units, orders and sales trends across channels.',
    stats: [
      {
        title: 'Sales (this month)',
        value: fmtMoney(last.revenue, { compact: true }),
        icon: IconCurrencyTaka,
        change: delta(last.revenue, prev.revenue),
      },
      {
        title: 'Orders',
        value: num(last.orders),
        icon: IconShoppingCart,
        change: delta(last.orders, prev.orders),
      },
      {
        title: 'Avg. order value',
        value: fmtMoney(Math.round(last.revenue / last.orders)),
        icon: IconReceipt,
        change: 1.6,
      },
      {
        title: 'Conversion rate',
        value: '2.8%',
        icon: IconChartLine,
        change: 0.3,
      },
    ],
    charts: [
      {
        title: 'Daily sales',
        description: 'Last 30 days',
        type: 'area',
        data: m.daily30,
        x: 'date',
        series: [{ key: 'revenue', label: 'Sales' }],
        format: 'money',
        span: 2,
      },
      {
        title: 'Sales by channel',
        type: 'donut',
        data: m
          .sumBy(m.orders, 'channel', 'total')
          .map((d) => ({ channel: d.name, total: d.value })),
        x: 'channel',
        series: [{ key: 'total', label: 'Sales' }],
        format: 'money',
      },
      {
        title: 'This week vs last week',
        type: 'bar',
        data: m.weekly,
        x: 'day',
        series: [
          { key: 'thisWeek', label: 'This week' },
          { key: 'lastWeek', label: 'Last week' },
        ],
        format: 'money',
        span: 2,
      },
      {
        title: 'Sales by category',
        type: 'donut',
        data: m
          .sumBy(
            m.products.map((p) => ({ ...p, rev: p.sold * p.price })),
            'category',
            'rev'
          )
          .map((d) => ({ category: d.name, rev: d.value })),
        x: 'category',
        series: [{ key: 'rev', label: 'Sales' }],
        format: 'money',
      },
    ],
  },
  revenue: {
    kind: 'dashboard',
    title: 'Revenue Analytics',
    description:
      'Gross revenue, net revenue after discounts and refunds, and profit.',
    stats: [
      {
        title: 'Gross revenue (12m)',
        value: fmtMoney(rev, { compact: true }),
        icon: IconCurrencyTaka,
        change: 18.4,
      },
      {
        title: 'Net revenue',
        value: fmtMoney(rev - sum(m.monthly, (x) => x.discounts + x.refunds), {
          compact: true,
        }),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Net profit',
        value: fmtMoney(profit, { compact: true }),
        icon: IconChartLine,
        change: 11.2,
      },
      {
        title: 'Profit margin',
        value: `${((profit / rev) * 100).toFixed(1)}%`,
        icon: IconChartLine,
      },
    ],
    charts: [
      {
        title: 'Revenue vs profit',
        type: 'area',
        data: m.monthly,
        x: 'month',
        series: [
          { key: 'revenue', label: 'Revenue' },
          { key: 'profit', label: 'Profit' },
        ],
        format: 'money',
        span: 3,
      },
      {
        title: 'Deductions by month',
        type: 'stacked',
        data: m.monthly,
        x: 'month',
        series: [
          { key: 'discounts', label: 'Discounts' },
          { key: 'refunds', label: 'Refunds' },
          { key: 'shippingCost', label: 'Shipping cost' },
        ],
        format: 'money',
        span: 2,
      },
      {
        title: 'Revenue by payment method',
        type: 'donut',
        data: m
          .sumBy(m.orders, 'method', 'total')
          .map((d) => ({ method: d.name, total: d.value })),
        x: 'method',
        series: [{ key: 'total', label: 'Revenue' }],
        format: 'money',
      },
    ],
  },
  orders: {
    kind: 'dashboard',
    title: 'Order Analytics',
    description: 'Volumes, fulfilment and cancellations.',
    stats: [
      {
        title: 'Orders (12m)',
        value: num(ordersYear),
        icon: IconShoppingCart,
        change: 14.8,
      },
      {
        title: 'Avg. per day',
        value: num(Math.round(ordersYear / 365)),
        icon: IconShoppingCart,
      },
      {
        title: 'Fulfilment time',
        value: '1.9 days',
        icon: IconReceipt,
        invert: true,
        change: -6.0,
      },
      {
        title: 'Cancellation rate',
        value: `${((m.orders.filter((o) => o.status === 'Cancelled').length / m.orders.length) * 100).toFixed(1)}%`,
        icon: IconReceipt,
        invert: true,
        change: -0.8,
      },
    ],
    charts: [
      {
        title: 'Monthly orders',
        type: 'bar',
        data: m.monthly,
        x: 'month',
        series: [{ key: 'orders', label: 'Orders' }],
        span: 2,
      },
      {
        title: 'Order status distribution',
        type: 'donut',
        data: m
          .countBy(m.orders, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'Orders' }],
      },
      {
        title: 'Orders by city',
        type: 'hbar',
        data: m
          .countBy(m.orders, 'city')
          .sort((a, b) => b.value - a.value)
          .map((d) => ({ city: d.name, orders: d.value })),
        x: 'city',
        series: [{ key: 'orders', label: 'Orders' }],
        span: 3,
      },
    ],
  },
  customers: {
    kind: 'dashboard',
    title: 'Customer Analytics',
    description: 'Acquisition, retention and lifetime value.',
    stats: [
      {
        title: 'Customers',
        value: num(m.customers.length * 152),
        icon: IconUsers,
        change: 5.3,
      },
      {
        title: 'New this month',
        value: num(last.newCustomers),
        icon: IconUserPlus,
        change: delta(last.newCustomers, prev.newCustomers),
      },
      {
        title: 'Repeat purchase rate',
        value: '38.6%',
        icon: IconChartLine,
        change: 2.2,
      },
      {
        title: 'Avg. lifetime value',
        value: fmtMoney(
          Math.round(sum(m.customers, (x) => x.spent) / m.customers.length)
        ),
        icon: IconCurrencyTaka,
      },
    ],
    charts: [
      {
        title: 'Customer growth',
        type: 'line',
        data: m.monthly,
        x: 'month',
        series: [
          { key: 'newCustomers', label: 'New' },
          { key: 'customers', label: 'Returning' },
        ],
        span: 2,
      },
      {
        title: 'Customers by group',
        type: 'donut',
        data: m
          .countBy(m.customers, 'group')
          .map((d) => ({ group: d.name, count: d.value })),
        x: 'group',
        series: [{ key: 'count', label: 'Customers' }],
      },
    ],
    tables: [
      {
        title: 'Top customers',
        href: '/customers/all',
        span: 3,
        rows: rows(
          [...m.customers].sort((a, b) => b.spent - a.spent).slice(0, 6)
        ),
        columns: [
          c('name', 'Customer', 'person'),
          c('city', 'City', 'text', { hideOnMobile: true }),
          c('group', 'Group', 'status'),
          c('orders', 'Orders', 'number', { align: 'right' }),
          money('spent', 'Spent'),
        ],
      },
    ],
  },
  products: {
    kind: 'dashboard',
    title: 'Product Performance',
    description: 'Best and worst sellers, ratings and stock coverage.',
    stats: [
      {
        title: 'Products sold',
        value: num(sum(m.products, (p) => p.sold)),
        icon: IconPackage,
        change: 9.4,
      },
      { title: 'Best seller', value: topProducts[0].name, icon: IconStar },
      {
        title: 'Avg. rating',
        value: (sum(m.products, (p) => p.rating) / m.products.length).toFixed(
          2
        ),
        icon: IconStar,
      },
      {
        title: 'Out of stock',
        value: num(m.products.filter((p) => p.stock === 0).length),
        icon: IconPackage,
        tone: 'danger',
      },
    ],
    charts: [
      {
        title: 'Top products by revenue',
        type: 'hbar',
        data: topProducts
          .slice(0, 8)
          .map((p) => ({ product: p.name, revenue: p.sold * p.price })),
        x: 'product',
        series: [{ key: 'revenue', label: 'Revenue' }],
        format: 'money',
        span: 2,
      },
      {
        title: 'Units by category',
        type: 'donut',
        data: m
          .sumBy(m.products, 'category', 'sold')
          .map((d) => ({ category: d.name, units: d.value })),
        x: 'category',
        series: [{ key: 'units', label: 'Units' }],
      },
    ],
    tables: [
      {
        title: 'Slow movers',
        href: '/catalog/products',
        span: 3,
        rows: rows([...m.products].sort((a, b) => a.sold - b.sold).slice(0, 6)),
        columns: [
          c('name', 'Product', 'product'),
          c('category', 'Category', 'text', { hideOnMobile: true }),
          c('sold', 'Units sold', 'number', { align: 'right' }),
          c('stock', 'Stock', 'number', { align: 'right' }),
          c('stockStatus', 'Inventory', 'status'),
        ],
      },
    ],
  },
}
