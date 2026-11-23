import {
  IconCircleCheck,
  IconClock,
  IconCurrencyTaka,
  IconShoppingCart,
  IconTruck,
  IconX,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { OrderDetails } from '../pages/order-details'
import { OrderInvoice } from '../pages/order-invoice'
import type { TableSpec } from '../types'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const orderColumns = [
  c('id', 'Order', 'strong'),
  c('customer', 'Customer', 'person'),
  c('date', 'Date', 'datetime', { hideOnMobile: true }),
  c('items', 'Items', 'number', { align: 'right', hideOnMobile: true }),
  c('method', 'Payment', 'text', { hideOnMobile: true }),
  c('paymentStatus', 'Paid', 'status', { hideOnMobile: true }),
  money('total', 'Total'),
  c('status', 'Status', 'status'),
]

const count = (s: string) => m.orders.filter((o) => o.status === s).length

const orderStats = [
  {
    title: 'Total Orders',
    value: num(m.orders.length),
    icon: IconShoppingCart,
    change: 8.2,
    caption: 'vs last month',
  },
  {
    title: 'Pending',
    value: num(count('Pending')),
    icon: IconClock,
    tone: 'warning' as const,
  },
  {
    title: 'In fulfilment',
    value: num(
      count('Confirmed') +
        count('Processing') +
        count('Ready to Ship') +
        count('Shipped')
    ),
    icon: IconTruck,
  },
  {
    title: 'Order value',
    value: fmtMoney(
      sum(m.orders, (o) => o.total),
      { compact: true }
    ),
    icon: IconCurrencyTaka,
    change: 12.5,
  },
]

function list(
  title: string,
  description: string,
  statuses?: string[],
  extra: Partial<TableSpec> = {}
): TableSpec {
  return {
    kind: 'table',
    title,
    description,
    rows: rows(m.orders),
    preset: statuses ? { key: 'status', values: statuses } : undefined,
    columns: orderColumns,
    searchKeys: ['id', 'customer', 'email', 'phone', 'tracking'],
    filters: [
      { key: 'method', label: 'Payment' },
      { key: 'paymentStatus', label: 'Payment status' },
      ...(statuses && statuses.length === 1
        ? []
        : [{ key: 'status', label: 'Status' }]),
    ],
    rowHref: (r) => `/orders/details?id=${r.id}`,
    ...extra,
  }
}

const notes = m.orders.slice(0, 30).map((o, i) => ({
  id: `NOTE-${400 - i}`,
  order: o.id,
  customer: o.customer,
  note: [
    'Customer requested delivery after 5pm.',
    'Gift wrap requested — add card.',
    'Called customer to confirm address.',
    'Partial stock; ship remaining items separately.',
    'COD amount confirmed by phone.',
  ][i % 5],
  author: ['Nusrat Jahan', 'Sadia Islam', 'Sabbir Khan'][i % 3],
  visibility: i % 4 === 0 ? 'Customer' : 'Internal',
  date: o.date,
}))

export const orderSection: SectionRegistry = {
  all: list(
    'All Orders',
    'Search, filter and manage every order across channels.',
    undefined,
    { stats: orderStats, tabsKey: 'status' }
  ),
  new: list(
    'New Orders',
    'Orders placed in the last 48 hours awaiting review.',
    ['Pending'],
    {
      stats: [
        {
          title: 'New today',
          value: num(count('Pending')),
          icon: IconShoppingCart,
          tone: 'warning',
        },
        {
          title: 'COD to confirm',
          value: num(
            m.orders.filter(
              (o) => o.status === 'Pending' && o.method === 'Cash on Delivery'
            ).length
          ),
          icon: IconClock,
        },
        {
          title: 'Prepaid',
          value: num(
            m.orders.filter(
              (o) => o.status === 'Pending' && o.method !== 'Cash on Delivery'
            ).length
          ),
          icon: IconCircleCheck,
          tone: 'success',
        },
      ],
      rowAction: { label: 'Confirm order', toast: 'Order confirmed' },
    }
  ),
  pending: list(
    'Pending Orders',
    'Awaiting confirmation or payment verification.',
    ['Pending'],
    { rowAction: { label: 'Confirm order', toast: 'Order confirmed' } }
  ),
  confirmed: list(
    'Confirmed Orders',
    'Confirmed and ready for picking.',
    ['Confirmed'],
    { rowAction: { label: 'Start processing', toast: 'Moved to Processing' } }
  ),
  processing: list(
    'Processing Orders',
    'Being picked and packed in the warehouse.',
    ['Processing'],
    {
      rowAction: { label: 'Mark ready to ship', toast: 'Marked Ready to Ship' },
    }
  ),
  'ready-to-ship': list(
    'Ready to Ship',
    'Packed parcels waiting for courier pickup.',
    ['Ready to Ship'],
    {
      rowAction: {
        label: 'Create shipment',
        toast: 'Shipment created with Pathao',
      },
    }
  ),
  completed: list('Completed Orders', 'Delivered orders.', ['Delivered']),
  cancelled: list(
    'Cancelled Orders',
    'Cancelled and returned orders. Reserved stock is released on cancellation.',
    ['Cancelled', 'Returned'],
    {
      stats: [
        {
          title: 'Cancelled',
          value: num(count('Cancelled')),
          icon: IconX,
          tone: 'danger',
        },
        {
          title: 'Returned',
          value: num(count('Returned')),
          icon: IconX,
          tone: 'warning',
        },
        {
          title: 'Cancellation rate',
          value: `${((count('Cancelled') / m.orders.length) * 100).toFixed(1)}%`,
          icon: IconShoppingCart,
          invert: true,
          change: -0.8,
        },
      ],
    }
  ),
  details: {
    kind: 'custom',
    title: 'Order Details',
    description:
      'Items, customer, payment, shipping, notes and the full activity timeline.',
    component: OrderDetails,
  },
  notes: {
    kind: 'table',
    title: 'Order Notes',
    description: 'Internal and customer-visible notes across all orders.',
    rows: rows(notes),
    columns: [
      c('order', 'Order', 'strong'),
      c('customer', 'Customer'),
      c('note', 'Note'),
      c('author', 'Author', 'text', { hideOnMobile: true }),
      c('visibility', 'Visibility', 'status'),
      c('date', 'Date', 'datetime', { hideOnMobile: true }),
    ],
    searchKeys: ['order', 'customer', 'note'],
    filters: [
      { key: 'visibility', label: 'Visibility' },
      { key: 'author', label: 'Author' },
    ],
    form: {
      entity: 'Note',
      fields: [
        {
          name: 'order',
          label: 'Order ID',
          required: true,
          placeholder: 'ORD-2048',
        },
        {
          name: 'visibility',
          label: 'Visibility',
          type: 'select',
          options: ['Internal', 'Customer'],
        },
        { name: 'note', label: 'Note', type: 'textarea', required: true },
      ],
    },
    rowHref: (r) => `/orders/details?id=${r.order}`,
  },
  invoice: {
    kind: 'custom',
    title: 'Order Invoice',
    description: 'Print or save the invoice as PDF.',
    component: OrderInvoice,
  },
}
