import {
  IconClock,
  IconCurrencyTaka,
  IconReceiptRefund,
  IconSearch,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import type { TableSpec } from '../types'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const columns = [
  c('id', 'RMA', 'strong'),
  c('order', 'Order', 'mono'),
  c('customer', 'Customer', 'text', { hideOnMobile: true }),
  c('product', 'Product'),
  c('type', 'Type', 'status'),
  c('reason', 'Reason', 'text', { hideOnMobile: true }),
  c('inspection', 'Inspection', 'status', { hideOnMobile: true }),
  money('amount', 'Value'),
  c('status', 'Status', 'status'),
]

const list = (
  title: string,
  description: string,
  filter: (r: (typeof m.returns)[number]) => boolean,
  extra: Partial<TableSpec> = {}
): TableSpec => ({
  kind: 'table',
  title,
  description,
  rows: rows(m.returns.filter(filter)),
  columns,
  searchKeys: ['id', 'order', 'customer', 'product'],
  filters: [
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status' },
  ],
  ...extra,
})

export const returnSection: SectionRegistry = {
  requests: list(
    'Return Requests',
    'All return and exchange requests from customers.',
    () => true,
    {
      tabsKey: 'status',
      stats: [
        {
          title: 'Open requests',
          value: num(m.returns.filter((r) => r.status === 'Requested').length),
          icon: IconClock,
          tone: 'warning',
        },
        {
          title: 'Inspecting',
          value: num(m.returns.filter((r) => r.status === 'Inspecting').length),
          icon: IconSearch,
        },
        {
          title: 'Return rate',
          value: '3.4%',
          icon: IconReceiptRefund,
          invert: true,
          change: -0.6,
        },
        {
          title: 'Value returned',
          value: fmtMoney(
            sum(m.returns, (r) => r.amount),
            { compact: true }
          ),
          icon: IconCurrencyTaka,
        },
      ],
    }
  ),
  approvals: list(
    'Return Approvals',
    'Approve or reject requests. Returned items go to inspection before restocking.',
    (r) => ['Requested', 'Inspecting'].includes(r.status),
    {
      rowAction: {
        label: 'Approve return',
        toast: 'Return approved — pickup booked',
      },
    }
  ),
  exchanges: list(
    'Exchange Requests',
    'Size or item exchanges. The replacement is reserved once approved.',
    (r) => r.type === 'Exchange',
    {
      rowAction: {
        label: 'Create replacement order',
        toast: 'Replacement order created',
      },
    }
  ),
  refunds: {
    kind: 'table',
    title: 'Refund Requests',
    description: 'Refunds are processed separately from returned inventory.',
    rows: rows(m.refunds.filter((r) => r.status !== 'Refunded')),
    columns: [
      c('id', 'Refund', 'mono'),
      c('rma', 'RMA', 'strong'),
      c('order', 'Order', 'mono'),
      c('customer', 'Customer'),
      money('amount', 'Amount'),
      c('method', 'Refund to'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['id', 'rma', 'order', 'customer'],
    rowAction: { label: 'Approve refund', toast: 'Refund approved' },
  },
  'refund-history': {
    kind: 'table',
    title: 'Refund History',
    description: 'Completed refunds.',
    rows: rows(m.refunds),
    columns: [
      c('id', 'Refund', 'mono'),
      c('rma', 'RMA', 'strong'),
      c('customer', 'Customer'),
      money('amount', 'Amount'),
      c('method', 'Refund to'),
      c('status', 'Status', 'status'),
      c('date', 'Date', 'date'),
    ],
    searchKeys: ['id', 'rma', 'customer'],
    filters: [
      { key: 'method', label: 'Method' },
      { key: 'status', label: 'Status' },
    ],
  },
  reasons: {
    kind: 'table',
    title: 'Return Reasons',
    description:
      'Reasons customers can choose, and whether items can be restocked.',
    rows: rows(m.returnReasons),
    columns: [
      c('reason', 'Reason', 'strong'),
      c('type', 'Default resolution', 'status'),
      c('restockable', 'Restockable'),
      c('requests', 'Requests', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['reason'],
    form: {
      entity: 'Reason',
      fields: [
        { name: 'reason', label: 'Reason', required: true },
        {
          name: 'type',
          label: 'Default resolution',
          type: 'select',
          options: ['Refund', 'Exchange'],
        },
        {
          name: 'restockable',
          label: 'Restockable',
          type: 'select',
          options: ['Yes', 'No', 'After inspection'],
        },
      ],
    },
  },
}
