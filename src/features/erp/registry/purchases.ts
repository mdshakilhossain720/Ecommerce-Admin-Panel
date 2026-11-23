import {
  IconClock,
  IconCurrencyTaka,
  IconReceipt,
  IconTruckDelivery,
  IconUsers,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { CreatePurchase, ReceiveProducts } from '../pages/purchase'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const poColumns = [
  c('id', 'PO number', 'strong'),
  c('supplier', 'Supplier'),
  c('warehouse', 'Warehouse', 'text', { hideOnMobile: true }),
  c('items', 'Items', 'number', { align: 'right', hideOnMobile: true }),
  money('total', 'Total'),
  c('paymentStatus', 'Payment', 'status'),
  c('status', 'Status', 'status'),
  c('date', 'Date', 'date', { hideOnMobile: true }),
]

const open = m.purchaseOrders.filter((p) =>
  ['Ordered', 'Partially Received'].includes(p.status)
)
const unpaid = m.purchaseOrders.filter((p) =>
  ['Unpaid', 'Partial'].includes(p.paymentStatus)
)

const stats = [
  {
    title: 'Purchases (30d)',
    value: fmtMoney(
      sum(m.purchaseOrders, (p) => p.total),
      { compact: true }
    ),
    icon: IconCurrencyTaka,
    change: 6.4,
  },
  {
    title: 'Open POs',
    value: num(open.length),
    icon: IconClock,
    tone: 'warning' as const,
  },
  {
    title: 'Payables',
    value: fmtMoney(
      sum(unpaid, (p) => p.total),
      { compact: true }
    ),
    icon: IconReceipt,
    tone: 'danger' as const,
  },
  {
    title: 'Active suppliers',
    value: num(m.suppliers.filter((s) => s.status === 'Active').length),
    icon: IconUsers,
  },
]

export const purchases: SectionRegistry = {
  dashboard: {
    kind: 'dashboard',
    title: 'Purchase Dashboard',
    description: 'Spend, open purchase orders and supplier payables.',
    stats,
    charts: [
      {
        title: 'Monthly purchases',
        type: 'area',
        data: m.monthly,
        x: 'month',
        series: [{ key: 'purchases', label: 'Purchases' }],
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
        series: [{ key: 'count', label: 'Orders' }],
      },
      {
        title: 'Spend by supplier',
        type: 'hbar',
        data: m
          .sumBy(m.purchaseOrders, 'supplier', 'total')
          .slice(0, 6)
          .map((d) => ({ supplier: d.name, total: d.value })),
        x: 'supplier',
        series: [{ key: 'total', label: 'Spend' }],
        format: 'money',
        span: 3,
      },
    ],
    tables: [
      {
        title: 'Awaiting delivery',
        href: '/purchases/orders',
        span: 3,
        rows: rows(open.slice(0, 6)),
        columns: [
          c('id', 'PO', 'strong'),
          c('supplier', 'Supplier'),
          c('expected', 'Expected', 'date'),
          money('total', 'Total'),
          c('status', 'Status', 'status'),
        ],
      },
    ],
  },
  orders: {
    kind: 'table',
    title: 'Purchase Orders',
    description:
      'Draft → Ordered → Partially Received → Received. Stock updates only for received quantities.',
    stats,
    rows: rows(m.purchaseOrders),
    columns: poColumns,
    searchKeys: ['id', 'supplier'],
    filters: [
      { key: 'supplier', label: 'Supplier' },
      { key: 'paymentStatus', label: 'Payment' },
    ],
    tabsKey: 'status',
    rowAction: { label: 'Receive products', toast: 'Opened receiving for' },
  },
  create: {
    kind: 'custom',
    title: 'Create Purchase',
    description: 'Raise a purchase order with a supplier.',
    component: CreatePurchase,
  },
  receive: {
    kind: 'custom',
    title: 'Receive Products',
    description:
      'Record received and damaged quantities against an open purchase order.',
    component: ReceiveProducts,
  },
  suppliers: {
    kind: 'table',
    title: 'Suppliers',
    description: 'Vendors, contacts and outstanding balances.',
    rows: rows(m.suppliers),
    columns: [
      c('company', 'Company', 'strong'),
      c('name', 'Contact person', 'person'),
      c('phone', 'Phone', 'text', { hideOnMobile: true }),
      c('city', 'City', 'text', { hideOnMobile: true }),
      c('purchases', 'POs', 'number', { align: 'right' }),
      money('balance', 'Balance due'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['company', 'name', 'email', 'phone'],
    filters: [
      { key: 'city', label: 'City' },
      { key: 'status', label: 'Status' },
    ],
    form: {
      entity: 'Supplier',
      fields: [
        { name: 'company', label: 'Company name', required: true },
        { name: 'name', label: 'Contact person', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', required: true },
        { name: 'address', label: 'Address', type: 'textarea' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  returns: {
    kind: 'table',
    title: 'Purchase Returns',
    description:
      'Goods sent back to suppliers. Stock is deducted when the return is dispatched.',
    rows: rows(m.purchaseReturns),
    columns: [
      c('id', 'Return', 'strong'),
      c('po', 'PO', 'mono'),
      c('supplier', 'Supplier'),
      c('items', 'Items', 'number', { align: 'right' }),
      money('amount', 'Credit'),
      c('reason', 'Reason', 'text', { hideOnMobile: true }),
      c('status', 'Status', 'status'),
      c('date', 'Date', 'date', { hideOnMobile: true }),
    ],
    searchKeys: ['id', 'po', 'supplier'],
    filters: [{ key: 'status', label: 'Status' }],
    form: {
      entity: 'Purchase return',
      fields: [
        {
          name: 'po',
          label: 'Purchase order',
          type: 'select',
          options: m.purchaseOrders
            .filter((p) => p.status === 'Received')
            .map((p) => p.id),
          required: true,
        },
        { name: 'items', label: 'Items', type: 'number', required: true },
        {
          name: 'reason',
          label: 'Reason',
          type: 'select',
          options: [
            'Damaged on arrival',
            'Wrong item',
            'Quality issue',
            'Excess quantity',
          ],
        },
        { name: 'note', label: 'Note', type: 'textarea' },
      ],
    },
  },
  history: {
    kind: 'table',
    title: 'Purchase History',
    description: 'Completed and cancelled purchase orders.',
    rows: rows(
      m.purchaseOrders.filter((p) =>
        ['Received', 'Cancelled'].includes(p.status)
      )
    ),
    columns: poColumns,
    searchKeys: ['id', 'supplier'],
    filters: [
      { key: 'supplier', label: 'Supplier' },
      { key: 'status', label: 'Status' },
    ],
    stats: [
      {
        title: 'Received POs',
        value: num(
          m.purchaseOrders.filter((p) => p.status === 'Received').length
        ),
        icon: IconTruckDelivery,
        tone: 'success',
      },
      {
        title: 'Value received',
        value: fmtMoney(
          sum(
            m.purchaseOrders.filter((p) => p.status === 'Received'),
            (p) => p.total
          ),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
      {
        title: 'Cancelled',
        value: num(
          m.purchaseOrders.filter((p) => p.status === 'Cancelled').length
        ),
        icon: IconReceipt,
        tone: 'danger',
      },
    ],
  },
}
