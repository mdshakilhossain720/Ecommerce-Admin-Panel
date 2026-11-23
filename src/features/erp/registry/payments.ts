import {
  IconAlertTriangle,
  IconCash,
  IconCircleCheck,
  IconClock,
  IconCurrencyTaka,
  IconReceiptRefund,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import type { TableSpec } from '../types'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const txColumns = [
  c('id', 'Transaction', 'mono'),
  c('order', 'Order', 'strong'),
  c('customer', 'Customer', 'text', { hideOnMobile: true }),
  c('method', 'Method'),
  money('amount', 'Amount'),
  money('fee', 'Fee'),
  c('gatewayRef', 'Gateway ref', 'mono', { hideOnMobile: true }),
  c('status', 'Status', 'status'),
  c('date', 'Date', 'datetime', { hideOnMobile: true }),
]

const verified = m.transactions.filter((t) => t.status === 'Verified')
const pending = m.transactions.filter(
  (t) => t.status === 'Pending Verification'
)
const cod = m.transactions.filter((t) => t.method === 'Cash on Delivery')
const online = m.transactions.filter((t) => t.method !== 'Cash on Delivery')

const tx = (
  title: string,
  description: string,
  list: typeof m.transactions,
  extra: Partial<TableSpec> = {}
): TableSpec => ({
  kind: 'table',
  title,
  description,
  rows: rows(list),
  columns: txColumns,
  searchKeys: ['id', 'order', 'customer', 'gatewayRef'],
  filters: [
    { key: 'method', label: 'Method' },
    { key: 'status', label: 'Status' },
  ],
  rowHref: (r) => `/orders/details?id=${r.order}`,
  ...extra,
})

const stats = [
  {
    title: 'Collected',
    value: fmtMoney(
      sum(verified, (t) => t.amount),
      { compact: true }
    ),
    icon: IconCurrencyTaka,
    change: 9.1,
  },
  {
    title: 'Pending verification',
    value: num(pending.length),
    icon: IconClock,
    tone: 'warning' as const,
  },
  {
    title: 'COD outstanding',
    value: fmtMoney(
      sum(
        cod.filter((t) => t.status === 'Awaiting Collection'),
        (t) => t.amount
      ),
      { compact: true }
    ),
    icon: IconCash,
  },
  {
    title: 'Gateway fees',
    value: fmtMoney(
      sum(m.transactions, (t) => t.fee),
      { compact: true }
    ),
    icon: IconReceiptRefund,
  },
]

export const payments: SectionRegistry = {
  dashboard: {
    kind: 'dashboard',
    title: 'Payment Dashboard',
    description:
      'Collections, gateway mix and transactions that need attention.',
    stats,
    charts: [
      {
        title: 'Revenue by payment method',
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
        title: 'Transaction status',
        type: 'donut',
        data: m
          .countBy(m.transactions, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'Transactions' }],
      },
    ],
    tables: [
      {
        title: 'Needs verification',
        href: '/payments/verification',
        span: 3,
        rows: rows(pending.slice(0, 6)),
        columns: [
          c('id', 'Transaction', 'mono'),
          c('order', 'Order', 'strong'),
          c('method', 'Method'),
          money('amount', 'Amount'),
          c('status', 'Status', 'status'),
        ],
      },
    ],
  },
  transactions: tx(
    'All Transactions',
    'Every payment attempt across gateways.',
    m.transactions,
    { stats, tabsKey: 'status' }
  ),
  methods: {
    kind: 'table',
    title: 'Payment Methods',
    description:
      'Enable gateways shown at checkout. Credentials live in Payment Settings on the server.',
    rows: rows(m.paymentMethodList),
    columns: [
      c('name', 'Method', 'product'),
      c('type', 'Type'),
      c('fee', 'Fee'),
      c('mode', 'Mode', 'status'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Payment method',
      fields: [
        {
          name: 'name',
          label: 'Method',
          type: 'select',
          options: [
            'Cash on Delivery',
            'bKash',
            'Nagad',
            'Rocket',
            'SSLCommerz',
            'Stripe',
            'PayPal',
          ],
        },
        {
          name: 'mode',
          label: 'Mode',
          type: 'select',
          options: ['Live', 'Sandbox'],
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Enabled', 'Disabled'],
        },
      ],
    },
  },
  cod: tx(
    'Cash on Delivery',
    'COD orders: amounts to collect from couriers and settled remittances.',
    cod,
    {
      stats: [
        {
          title: 'To collect',
          value: fmtMoney(
            sum(
              cod.filter((t) => t.status === 'Awaiting Collection'),
              (t) => t.amount
            ),
            { compact: true }
          ),
          icon: IconCash,
          tone: 'warning',
        },
        {
          title: 'Collected',
          value: fmtMoney(
            sum(
              cod.filter((t) => t.status === 'Verified'),
              (t) => t.amount
            ),
            { compact: true }
          ),
          icon: IconCircleCheck,
          tone: 'success',
        },
        {
          title: 'COD share',
          value: `${Math.round((cod.length / m.transactions.length) * 100)}%`,
          icon: IconCurrencyTaka,
        },
      ],
      rowAction: {
        label: 'Mark remittance received',
        toast: 'Remittance matched',
      },
    }
  ),
  online: tx(
    'Online Payments',
    'bKash, Nagad, Rocket, SSLCommerz, Stripe and PayPal.',
    online,
    { tabsKey: 'method' }
  ),
  verification: tx(
    'Payment Verification',
    'Payments are marked successful only after gateway confirmation (IPN / callback).',
    pending,
    {
      stats: [
        {
          title: 'Awaiting verification',
          value: num(pending.length),
          icon: IconClock,
          tone: 'warning',
        },
        {
          title: 'Amount on hold',
          value: fmtMoney(
            sum(pending, (t) => t.amount),
            { compact: true }
          ),
          icon: IconCurrencyTaka,
        },
        {
          title: 'Failed today',
          value: num(
            m.transactions.filter((t) => t.status === 'Failed').length
          ),
          icon: IconAlertTriangle,
          tone: 'danger',
        },
      ],
      rowAction: {
        label: 'Re-check with gateway',
        toast: 'Verification requested from gateway for',
      },
    }
  ),
  refunds: {
    kind: 'table',
    title: 'Refund Management',
    description:
      'Approve and process refunds to the original payment method or store credit.',
    rows: rows(m.refunds),
    columns: [
      c('id', 'Refund', 'mono'),
      c('order', 'Order', 'strong'),
      c('customer', 'Customer'),
      money('amount', 'Amount'),
      c('method', 'Refund to'),
      c('status', 'Status', 'status'),
      c('date', 'Date', 'date', { hideOnMobile: true }),
    ],
    searchKeys: ['id', 'order', 'customer'],
    tabsKey: 'status',
    rowAction: { label: 'Process refund', toast: 'Refund sent' },
  },
  history: tx(
    'Payment History',
    'Settled, refunded and failed transactions.',
    m.transactions.filter((t) =>
      ['Verified', 'Refunded', 'Failed'].includes(t.status)
    )
  ),
}
