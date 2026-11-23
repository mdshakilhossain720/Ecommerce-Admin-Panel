import {
  IconChartLine,
  IconCurrencyTaka,
  IconPackage,
  IconReceipt,
  IconReceiptTax,
  IconShoppingCart,
  IconTruck,
  IconUsers,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import type { DashboardSpec } from '../types'
import { analytics } from './analytics'
import { c, money, pct, rows, sum, type SectionRegistry } from './helpers'
import { inventory } from './inventory'

const asReport = (
  spec: DashboardSpec,
  title: string,
  description: string
): DashboardSpec => ({
  ...spec,
  report: true,
  title,
  description,
})

const T = (k: keyof (typeof m.monthly)[number]) =>
  sum(m.monthly, (x) => Number(x[k]))
const revenue = T('revenue')
const cogs = T('cogs')
const discounts = T('discounts')
const refunds = T('refunds')
const shippingCost = T('shippingCost')
const expenses = T('expenses')
const grossProfit = revenue - discounts - refunds - cogs
const netProfit = grossProfit - shippingCost - expenses

const pnl = [
  { id: 'l1', line: 'Gross sales', amount: revenue, share: 100 },
  {
    id: 'l2',
    line: '− Discounts',
    amount: -discounts,
    share: -pct(discounts, revenue),
  },
  {
    id: 'l3',
    line: '− Refunds & returns',
    amount: -refunds,
    share: -pct(refunds, revenue),
  },
  {
    id: 'l4',
    line: 'Net sales',
    amount: revenue - discounts - refunds,
    share: pct(revenue - discounts - refunds, revenue),
  },
  {
    id: 'l5',
    line: '− Cost of goods sold (purchase cost)',
    amount: -cogs,
    share: -pct(cogs, revenue),
  },
  {
    id: 'l6',
    line: 'Gross profit',
    amount: grossProfit,
    share: pct(grossProfit, revenue),
  },
  {
    id: 'l7',
    line: '− Shipping & courier costs',
    amount: -shippingCost,
    share: -pct(shippingCost, revenue),
  },
  {
    id: 'l8',
    line: '− Operating expenses (gateway fees, marketing, salaries)',
    amount: -expenses,
    share: -pct(expenses, revenue),
  },
  {
    id: 'l9',
    line: 'Net profit',
    amount: netProfit,
    share: pct(netProfit, revenue),
  },
]

export const reports: SectionRegistry = {
  sales: asReport(
    analytics.sales as DashboardSpec,
    'Sales Reports',
    'Sales by day, channel and category for the selected period.'
  ),
  orders: asReport(
    analytics.orders as DashboardSpec,
    'Order Reports',
    'Order volumes, statuses and geography.'
  ),
  revenue: asReport(
    analytics.revenue as DashboardSpec,
    'Revenue Reports',
    'Gross vs net revenue, deductions and payment mix.'
  ),
  products: asReport(
    analytics.products as DashboardSpec,
    'Product Reports',
    'Product revenue, units and slow movers.'
  ),
  inventory: asReport(
    inventory.reports as DashboardSpec,
    'Inventory Reports',
    'Stock valuation and movement summary.'
  ),
  purchases: {
    kind: 'dashboard',
    report: true,
    title: 'Purchase Reports',
    description: 'Purchase spend, PO status and payables.',
    stats: [
      {
        title: 'Purchases (12m)',
        value: fmtMoney(T('purchases'), { compact: true }),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Purchase orders',
        value: num(m.purchaseOrders.length),
        icon: IconReceipt,
      },
      {
        title: 'Received',
        value: num(
          m.purchaseOrders.filter((p) => p.status === 'Received').length
        ),
        icon: IconPackage,
        tone: 'success',
      },
      {
        title: 'Payables',
        value: fmtMoney(
          sum(
            m.purchaseOrders.filter((p) => p.paymentStatus !== 'Paid'),
            (p) => p.total
          ),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
        tone: 'warning',
      },
    ],
    charts: [
      {
        title: 'Purchases vs COGS',
        type: 'line',
        data: m.monthly,
        x: 'month',
        series: [
          { key: 'purchases', label: 'Purchases' },
          { key: 'cogs', label: 'Cost of goods sold' },
        ],
        format: 'money',
        span: 2,
      },
      {
        title: 'PO status',
        type: 'donut',
        data: m
          .countBy(m.purchaseOrders, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'POs' }],
      },
    ],
  },
  suppliers: {
    kind: 'dashboard',
    report: true,
    title: 'Supplier Reports',
    description: 'Spend, order count and balances per supplier.',
    stats: [
      { title: 'Suppliers', value: num(m.suppliers.length), icon: IconUsers },
      {
        title: 'Outstanding',
        value: fmtMoney(
          sum(m.suppliers, (s) => s.balance),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
        tone: 'warning',
      },
      {
        title: 'Returns to suppliers',
        value: num(m.purchaseReturns.length),
        icon: IconReceipt,
      },
    ],
    charts: [
      {
        title: 'Spend by supplier',
        type: 'hbar',
        data: m
          .sumBy(m.purchaseOrders, 'supplier', 'total')
          .slice(0, 10)
          .map((d) => ({ supplier: d.name, total: d.value })),
        x: 'supplier',
        series: [{ key: 'total', label: 'Spend' }],
        format: 'money',
        span: 3,
      },
    ],
    tables: [
      {
        title: 'Supplier balances',
        span: 3,
        rows: rows(m.suppliers.filter((s) => s.balance > 0)),
        columns: [
          c('company', 'Supplier', 'strong'),
          c('purchases', 'POs', 'number', { align: 'right' }),
          money('balance', 'Balance due'),
          c('status', 'Status', 'status'),
        ],
      },
    ],
  },
  customers: asReport(
    analytics.customers as DashboardSpec,
    'Customer Reports',
    'Acquisition, groups and top customers.'
  ),
  payments: {
    kind: 'dashboard',
    report: true,
    title: 'Payment Reports',
    description: 'Collections by method, status and gateway fees.',
    stats: [
      {
        title: 'Collected',
        value: fmtMoney(
          sum(
            m.transactions.filter((t) => t.status === 'Verified'),
            (t) => t.amount
          ),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Gateway fees',
        value: fmtMoney(
          sum(m.transactions, (t) => t.fee),
          { compact: true }
        ),
        icon: IconReceipt,
      },
      {
        title: 'COD share',
        value: `${pct(m.transactions.filter((t) => t.method === 'Cash on Delivery').length, m.transactions.length)}%`,
        icon: IconChartLine,
      },
    ],
    charts: [
      {
        title: 'Amount by method',
        type: 'hbar',
        data: m
          .sumBy(m.transactions, 'method', 'amount')
          .map((d) => ({ method: d.name, amount: d.value })),
        x: 'method',
        series: [{ key: 'amount', label: 'Amount' }],
        format: 'money',
        span: 2,
      },
      {
        title: 'Status',
        type: 'donut',
        data: m
          .countBy(m.transactions, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'Transactions' }],
      },
    ],
  },
  shipping: {
    kind: 'dashboard',
    report: true,
    title: 'Shipping Reports',
    description: 'Courier volumes, success rates and delivery charges.',
    stats: [
      { title: 'Shipments', value: num(m.shipments.length), icon: IconTruck },
      {
        title: 'Delivery charges',
        value: fmtMoney(
          sum(m.shipments, (s) => s.charge),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Failed',
        value: num(m.shipments.filter((s) => s.status === 'Failed').length),
        icon: IconTruck,
        tone: 'danger',
      },
    ],
    charts: [
      {
        title: 'Shipments by courier',
        type: 'donut',
        data: m
          .countBy(m.shipments, 'courier')
          .map((d) => ({ courier: d.name, count: d.value })),
        x: 'courier',
        series: [{ key: 'count', label: 'Shipments' }],
      },
      {
        title: 'Courier success rate',
        type: 'hbar',
        data: m.courierList.map((x) => ({
          courier: x.name,
          success: x.success,
        })),
        x: 'courier',
        series: [{ key: 'success', label: 'Success %' }],
        span: 2,
      },
    ],
  },
  returns: {
    kind: 'dashboard',
    report: true,
    title: 'Return Reports',
    description: 'Return rate, reasons and refund value.',
    stats: [
      { title: 'Returns', value: num(m.returns.length), icon: IconReceipt },
      {
        title: 'Refunded',
        value: fmtMoney(
          sum(
            m.refunds.filter((r) => r.status === 'Refunded'),
            (r) => r.amount
          ),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Exchange share',
        value: `${pct(m.returns.filter((r) => r.type === 'Exchange').length, m.returns.length)}%`,
        icon: IconChartLine,
      },
    ],
    charts: [
      {
        title: 'Returns by reason',
        type: 'hbar',
        data: m
          .countBy(m.returns, 'reason')
          .sort((a, b) => b.value - a.value)
          .map((d) => ({ reason: d.name, count: d.value })),
        x: 'reason',
        series: [{ key: 'count', label: 'Returns' }],
        span: 2,
      },
      {
        title: 'Return status',
        type: 'donut',
        data: m
          .countBy(m.returns, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'Returns' }],
      },
    ],
  },
  tax: {
    kind: 'dashboard',
    report: true,
    title: 'Tax Reports',
    description: 'VAT collected on sales vs input VAT paid on purchases.',
    stats: [
      {
        title: 'Output VAT (sales)',
        value: fmtMoney(T('tax'), { compact: true }),
        icon: IconReceiptTax,
      },
      {
        title: 'Input VAT (purchases)',
        value: fmtMoney(Math.round(T('purchases') * 0.05), { compact: true }),
        icon: IconReceiptTax,
      },
      {
        title: 'Net VAT payable',
        value: fmtMoney(T('tax') - Math.round(T('purchases') * 0.05), {
          compact: true,
        }),
        icon: IconCurrencyTaka,
        tone: 'warning',
      },
    ],
    charts: [
      {
        title: 'VAT collected by month',
        type: 'bar',
        data: m.monthly,
        x: 'month',
        series: [{ key: 'tax', label: 'VAT' }],
        format: 'money',
        span: 3,
      },
    ],
  },
  'profit-loss': {
    kind: 'dashboard',
    report: true,
    title: 'Profit & Loss',
    description:
      'Net profit after purchase cost, discounts, refunds, shipping and operating expenses — not revenue.',
    stats: [
      {
        title: 'Net sales',
        value: fmtMoney(revenue - discounts - refunds, { compact: true }),
        icon: IconShoppingCart,
      },
      {
        title: 'Gross profit',
        value: fmtMoney(grossProfit, { compact: true }),
        icon: IconChartLine,
        caption: `${pct(grossProfit, revenue)}% margin`,
      },
      {
        title: 'Total costs',
        value: fmtMoney(cogs + shippingCost + expenses, { compact: true }),
        icon: IconReceipt,
      },
      {
        title: 'Net profit',
        value: fmtMoney(netProfit, { compact: true }),
        icon: IconCurrencyTaka,
        tone: 'success',
        caption: `${pct(netProfit, revenue)}% net margin`,
      },
    ],
    charts: [
      {
        title: 'Revenue, costs and profit',
        type: 'bar',
        data: m.monthly.map((x) => ({
          month: x.month,
          revenue: x.revenue,
          costs: x.cogs + x.shippingCost + x.expenses + x.discounts + x.refunds,
          profit: x.profit,
        })),
        x: 'month',
        series: [
          { key: 'revenue', label: 'Revenue' },
          { key: 'costs', label: 'All costs' },
          { key: 'profit', label: 'Net profit' },
        ],
        format: 'money',
        span: 3,
      },
    ],
    tables: [
      {
        title: 'Statement (last 12 months)',
        span: 3,
        rows: rows(pnl),
        columns: [
          c('line', 'Line item', 'strong'),
          money('amount', 'Amount'),
          c('share', '% of sales', 'percent', { align: 'right' }),
        ],
      },
    ],
  },
}
