import {
  IconAlertTriangle,
  IconCircleCheck,
  IconClock,
  IconCurrencyTaka,
  IconTruck,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import { ShipmentTracking } from '../pages/tracking'
import type { Row } from '../types'
import { c, money, pct, rows, sum, type SectionRegistry } from './helpers'

const shipmentColumns = [
  c('id', 'Shipment', 'mono'),
  c('order', 'Order', 'strong'),
  c('customer', 'Customer', 'text', { hideOnMobile: true }),
  c('courier', 'Courier'),
  c('tracking', 'Tracking', 'mono', { hideOnMobile: true }),
  money('cod', 'COD'),
  c('status', 'Status', 'status'),
  c('date', 'Created', 'date', { hideOnMobile: true }),
]

const delivered = m.shipments.filter((s) => s.status === 'Delivered').length
const failed = m.shipments.filter((s) => s.status === 'Failed')
const transit = m.shipments.filter((s) =>
  ['Picked Up', 'In Transit', 'Out for Delivery'].includes(s.status)
).length

const stats = [
  {
    title: 'Shipments',
    value: num(m.shipments.length),
    icon: IconTruck,
    change: 7.6,
  },
  { title: 'In transit', value: num(transit), icon: IconClock },
  {
    title: 'Success rate',
    value: `${pct(delivered, delivered + failed.length)}%`,
    icon: IconCircleCheck,
    tone: 'success' as const,
  },
  {
    title: 'Failed',
    value: num(failed.length),
    icon: IconAlertTriangle,
    tone: 'danger' as const,
  },
]

const shipmentsTable = (
  title: string,
  description: string,
  statuses?: string[],
  rowAction?: { label: string; toast: string }
) => ({
  kind: 'table' as const,
  title,
  description,
  rows: rows(
    statuses
      ? m.shipments.filter((s) => statuses.includes(s.status))
      : m.shipments
  ),
  columns: shipmentColumns,
  searchKeys: ['id', 'order', 'tracking', 'customer'],
  filters: [
    { key: 'courier', label: 'Courier' },
    ...(statuses?.length === 1 ? [] : [{ key: 'status', label: 'Status' }]),
  ],
  rowHref: (r: Row) => `/orders/details?id=${r.order}`,
  rowAction,
})

export const shipping: SectionRegistry = {
  dashboard: {
    kind: 'dashboard',
    title: 'Shipping Dashboard',
    description: 'Courier performance, delivery status and COD collection.',
    stats,
    charts: [
      {
        title: 'Shipments by courier',
        type: 'bar',
        data: m.courierList.slice(0, 4).map((cr) => ({
          courier: cr.name,
          delivered: m.shipments.filter(
            (s) => s.courier === cr.name && s.status === 'Delivered'
          ).length,
          failed: m.shipments.filter(
            (s) => s.courier === cr.name && s.status === 'Failed'
          ).length,
        })),
        x: 'courier',
        series: [
          { key: 'delivered', label: 'Delivered' },
          { key: 'failed', label: 'Failed' },
        ],
        span: 2,
      },
      {
        title: 'Delivery status',
        type: 'donut',
        data: m
          .countBy(m.shipments, 'status')
          .map((d) => ({ status: d.name, count: d.value })),
        x: 'status',
        series: [{ key: 'count', label: 'Shipments' }],
      },
    ],
    tables: [
      {
        title: 'Failed deliveries',
        href: '/shipping/failed',
        span: 2,
        rows: rows(failed.slice(0, 5)),
        columns: [
          c('order', 'Order', 'strong'),
          c('courier', 'Courier'),
          c('failReason', 'Reason'),
          c('attempts', 'Attempts', 'number', { align: 'right' }),
        ],
      },
      {
        title: 'Courier SLA',
        href: '/shipping/couriers',
        rows: rows(m.courierList),
        columns: [
          c('name', 'Courier', 'strong'),
          c('avgDays', 'Avg days', 'number', { align: 'right' }),
          c('success', 'Success %', 'percent', { align: 'right' }),
        ],
      },
    ],
  },
  zones: {
    kind: 'table',
    title: 'Shipping Zones',
    description: 'Group delivery areas with their own methods and rates.',
    rows: rows(m.shippingZones),
    columns: [
      c('name', 'Zone', 'strong'),
      c('regions', 'Regions'),
      c('methods', 'Methods', 'number', { align: 'right' }),
      money('rate', 'Base rate'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'regions'],
    form: {
      entity: 'Zone',
      fields: [
        { name: 'name', label: 'Zone name', required: true },
        {
          name: 'regions',
          label: 'Districts / regions',
          type: 'textarea',
          required: true,
        },
        { name: 'rate', label: 'Base rate', type: 'money', required: true },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  methods: {
    kind: 'table',
    title: 'Shipping Methods',
    description: 'Delivery options shown at checkout.',
    rows: rows(m.shippingMethods),
    columns: [
      c('name', 'Method', 'strong'),
      c('eta', 'Delivery time'),
      c('zones', 'Zones', 'number', { align: 'right' }),
      c('fee', 'Fee'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Method',
      fields: [
        { name: 'name', label: 'Name', required: true },
        { name: 'eta', label: 'Delivery time', placeholder: '2–4 days' },
        { name: 'fee', label: 'Fee rule' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Inactive'],
        },
      ],
    },
  },
  rates: {
    kind: 'table',
    title: 'Shipping Rates',
    description: 'Weight-based rates per zone, plus COD charge.',
    rows: rows(m.shippingRates),
    columns: [
      c('zone', 'Zone', 'strong'),
      c('weight', 'Weight'),
      money('rate', 'Rate'),
      c('cod', 'COD charge'),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['zone'],
    filters: [{ key: 'zone', label: 'Zone' }],
    form: {
      entity: 'Rate',
      fields: [
        {
          name: 'zone',
          label: 'Zone',
          type: 'select',
          options: m.shippingZones.map((z) => z.name),
        },
        { name: 'weight', label: 'Weight range', required: true },
        { name: 'rate', label: 'Rate', type: 'money', required: true },
        { name: 'cod', label: 'COD charge', placeholder: '1%' },
      ],
    },
  },
  couriers: {
    kind: 'table',
    title: 'Courier Management',
    description:
      'Connect Pathao, Steadfast, REDX and Paperfly. API credentials are stored on the server and never shown here.',
    rows: rows(m.courierList),
    columns: [
      c('name', 'Courier', 'product'),
      c('type', 'Integration', 'status'),
      c('coverage', 'Coverage', 'text', { hideOnMobile: true }),
      c('shipments', 'Shipments', 'number', { align: 'right' }),
      c('success', 'Success %', 'percent', { align: 'right' }),
      c('avgDays', 'Avg days', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name'],
    form: {
      entity: 'Courier',
      fields: [
        {
          name: 'name',
          label: 'Courier',
          type: 'select',
          options: ['Pathao', 'Steadfast', 'REDX', 'Paperfly', 'Own Riders'],
        },
        {
          name: 'type',
          label: 'Integration',
          type: 'select',
          options: ['API', 'Manual'],
        },
        {
          name: 'apiKey',
          label: 'API key',
          type: 'password',
          help: 'Sent to the server and stored encrypted.',
        },
        { name: 'secret', label: 'API secret', type: 'password' },
        { name: 'sandbox', label: 'Sandbox mode', type: 'switch' },
      ],
    },
    rowAction: { label: 'Test connection', toast: 'Connection OK' },
  },
  shipments: {
    ...shipmentsTable(
      'Shipment Management',
      'Create and manage courier shipments for packed orders.',
      undefined,
      { label: 'Print label', toast: 'Label sent to printer' }
    ),
    stats,
    tabsKey: 'status',
  },
  tracking: {
    kind: 'custom',
    title: 'Shipment Tracking',
    description: 'Look up any parcel by tracking number or order ID.',
    component: ShipmentTracking,
  },
  'delivery-status': {
    ...shipmentsTable(
      'Delivery Status',
      'Live status of parcels currently with couriers.',
      ['Pickup Pending', 'Picked Up', 'In Transit', 'Out for Delivery']
    ),
    tabsKey: 'status',
  },
  failed: {
    ...shipmentsTable(
      'Failed Deliveries',
      'Re-attempt, contact the customer or return to sender.',
      ['Failed'],
      {
        label: 'Schedule re-attempt',
        toast: 'Re-attempt scheduled for tomorrow',
      }
    ),
    columns: [
      ...shipmentColumns.slice(0, 4),
      c('failReason', 'Reason'),
      c('attempts', 'Attempts', 'number', { align: 'right' }),
      c('status', 'Status', 'status'),
    ],
    stats: [
      {
        title: 'Failed',
        value: num(failed.length),
        icon: IconAlertTriangle,
        tone: 'danger',
      },
      {
        title: 'COD at risk',
        value: fmtMoney(
          sum(failed, (s) => s.cod),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
        tone: 'warning',
      },
      {
        title: 'Failure rate',
        value: `${pct(failed.length, m.shipments.length)}%`,
        icon: IconTruck,
        invert: true,
        change: -1.2,
      },
    ],
  },
  returns: shipmentsTable(
    'Return Shipments',
    'Parcels returned to sender. Stock is restocked only after inspection.',
    ['Returned'],
    { label: 'Send to inspection', toast: 'Sent to inspection queue' }
  ),
}
