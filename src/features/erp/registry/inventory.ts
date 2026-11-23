import {
  IconAlertTriangle,
  IconBuildingWarehouse,
  IconCurrencyTaka,
  IconPackage,
  IconPackageOff,
  IconTransfer,
} from '@tabler/icons-react'
import { money as fmtMoney, num } from '@/lib/format'
import * as m from '../data/mock'
import {
  StockAdjustment,
  StockIn,
  StockOut,
  StockTransfer,
} from '../pages/stock-movement'
import { c, money, rows, sum, type SectionRegistry } from './helpers'

const stockValue = sum(m.stockList, (s) => s.value)
const low = m.stockList.filter((s) => s.status === 'Low Stock')
const out = m.stockList.filter((s) => s.status === 'Out of Stock')
const units = sum(m.stockList, (s) => s.available)

const stockColumns = [
  c('product', 'Product', 'strong'),
  c('sku', 'SKU', 'mono', { hideOnMobile: true }),
  c('warehouse', 'Warehouse'),
  c('available', 'Available', 'number', { align: 'right' }),
  c('reserved', 'Reserved', 'number', { align: 'right', hideOnMobile: true }),
  c('minStock', 'Min', 'number', { align: 'right', hideOnMobile: true }),
  money('value', 'Stock value'),
  c('status', 'Status', 'status'),
]

const movementColumns = [
  c('id', 'Movement', 'mono'),
  c('type', 'Type', 'status'),
  c('product', 'Product', 'strong'),
  c('warehouse', 'Warehouse', 'text', { hideOnMobile: true }),
  c('qty', 'Qty', 'signed', { align: 'right' }),
  c('before', 'Before', 'number', { align: 'right', hideOnMobile: true }),
  c('after', 'After', 'number', { align: 'right', hideOnMobile: true }),
  c('reference', 'Reference', 'mono', { hideOnMobile: true }),
  c('user', 'By', 'text', { hideOnMobile: true }),
  c('date', 'Date', 'datetime'),
]

const byWarehouse = m.warehouses.map((w) => ({
  warehouse: w.name,
  available: sum(
    m.stockList.filter((s) => s.warehouse === w.name),
    (s) => s.available
  ),
  reserved: sum(
    m.stockList.filter((s) => s.warehouse === w.name),
    (s) => s.reserved
  ),
}))

const movementTrend = [
  'Week 1',
  'Week 2',
  'Week 3',
  'Week 4',
  'Week 5',
  'Week 6',
].map((week, i) => ({
  week,
  in: [820, 640, 910, 700, 1050, 880][i],
  out: [710, 690, 760, 820, 930, 990][i],
}))

const inventoryStats = [
  {
    title: 'Stock Value',
    value: fmtMoney(stockValue, { compact: true }),
    icon: IconCurrencyTaka,
    change: 3.2,
    caption: 'at cost',
  },
  { title: 'Units Available', value: num(units), icon: IconPackage },
  {
    title: 'Low Stock',
    value: num(low.length),
    icon: IconAlertTriangle,
    tone: 'warning' as const,
  },
  {
    title: 'Out of Stock',
    value: num(out.length),
    icon: IconPackageOff,
    tone: 'danger' as const,
  },
]

export const inventory: SectionRegistry = {
  dashboard: {
    kind: 'dashboard',
    title: 'Inventory Dashboard',
    description:
      'Stock health across warehouses, movements and items that need reordering.',
    stats: inventoryStats,
    charts: [
      {
        title: 'Stock in vs out',
        description: 'Units moved per week',
        type: 'bar',
        data: movementTrend,
        x: 'week',
        series: [
          { key: 'in', label: 'Stock in' },
          { key: 'out', label: 'Stock out' },
        ],
        span: 2,
      },
      {
        title: 'Stock by warehouse',
        type: 'donut',
        data: byWarehouse,
        x: 'warehouse',
        series: [{ key: 'available', label: 'Units' }],
      },
    ],
    tables: [
      {
        title: 'Low stock alerts',
        href: '/inventory/low-stock',
        span: 2,
        rows: rows([...out, ...low].slice(0, 6)),
        columns: [
          c('product', 'Product', 'strong'),
          c('warehouse', 'Warehouse', 'text', { hideOnMobile: true }),
          c('available', 'Available', 'number', { align: 'right' }),
          c('minStock', 'Min', 'number', { align: 'right' }),
          c('status', 'Status', 'status'),
        ],
      },
      {
        title: 'Latest movements',
        href: '/inventory/history',
        rows: rows(m.stockMovements.slice(0, 6)),
        columns: [
          c('type', 'Type', 'status'),
          c('product', 'Product'),
          c('qty', 'Qty', 'signed', { align: 'right' }),
        ],
      },
    ],
  },
  stock: {
    kind: 'table',
    title: 'Stock List',
    description:
      'Available, reserved and minimum stock per product and warehouse.',
    stats: inventoryStats,
    rows: rows(m.stockList),
    columns: stockColumns,
    searchKeys: ['product', 'sku'],
    filters: [
      { key: 'warehouse', label: 'Warehouse' },
      { key: 'status', label: 'Status' },
    ],
    tabsKey: 'status',
  },
  warehouses: {
    kind: 'table',
    title: 'Warehouse Management',
    description: 'Storage locations, capacity and managers.',
    stats: [
      {
        title: 'Warehouses',
        value: num(m.warehouses.length),
        icon: IconBuildingWarehouse,
      },
      {
        title: 'Total capacity',
        value: num(sum(m.warehouses, (w) => w.capacity)),
        icon: IconPackage,
        caption: 'units',
      },
      {
        title: 'Utilisation',
        value: `${Math.round((sum(m.warehouses, (w) => w.used) / sum(m.warehouses, (w) => w.capacity)) * 100)}%`,
        icon: IconTransfer,
      },
    ],
    rows: rows(m.warehouses),
    columns: [
      c('name', 'Warehouse', 'strong'),
      c('code', 'Code', 'mono'),
      c('city', 'City'),
      c('manager', 'Manager', 'person', { hideOnMobile: true }),
      c('used', 'Utilisation', 'progress', { maxKey: 'capacity' }),
      c('status', 'Status', 'status'),
    ],
    searchKeys: ['name', 'city', 'code'],
    form: {
      entity: 'Warehouse',
      fields: [
        { name: 'name', label: 'Name', required: true },
        { name: 'code', label: 'Code', required: true, placeholder: 'DHK' },
        { name: 'city', label: 'City', required: true },
        { name: 'manager', label: 'Manager' },
        { name: 'capacity', label: 'Capacity (units)', type: 'number' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: ['Active', 'Maintenance', 'Inactive'],
        },
        { name: 'address', label: 'Address', type: 'textarea' },
      ],
    },
  },
  'stock-in': {
    kind: 'custom',
    title: 'Stock In',
    description:
      'Receive goods into a warehouse. Purchases received through Purchase Orders are recorded automatically.',
    component: StockIn,
  },
  'stock-out': {
    kind: 'custom',
    title: 'Stock Out',
    description: 'Remove damaged, expired or internally used stock.',
    component: StockOut,
  },
  transfer: {
    kind: 'custom',
    title: 'Stock Transfer',
    description:
      'Move stock between warehouses. Units stay reserved until the transfer is received.',
    component: StockTransfer,
  },
  adjustment: {
    kind: 'custom',
    title: 'Stock Adjustment',
    description:
      'Correct counts after an audit. A note is mandatory for every adjustment.',
    component: StockAdjustment,
  },
  'low-stock': {
    kind: 'table',
    title: 'Low Stock Alerts',
    description:
      'Items at or below their minimum stock. Create a purchase order to restock.',
    stats: [
      {
        title: 'Low stock',
        value: num(low.length),
        icon: IconAlertTriangle,
        tone: 'warning',
      },
      {
        title: 'Out of stock',
        value: num(out.length),
        icon: IconPackageOff,
        tone: 'danger',
      },
      {
        title: 'Reorder value',
        value: fmtMoney(
          sum(
            [...low, ...out],
            (s) =>
              (s.minStock * 2 - s.available) *
              (s.value / Math.max(1, s.available) || 800)
          ),
          { compact: true }
        ),
        icon: IconCurrencyTaka,
      },
    ],
    rows: rows([...out, ...low]),
    columns: stockColumns,
    searchKeys: ['product', 'sku'],
    filters: [
      { key: 'warehouse', label: 'Warehouse' },
      { key: 'status', label: 'Status' },
    ],
    rowAction: {
      label: 'Create purchase order',
      toast: 'Draft purchase order created',
    },
  },
  history: {
    kind: 'table',
    title: 'Stock History',
    description: 'Immutable audit trail of every stock movement.',
    rows: rows(m.stockMovements),
    columns: movementColumns,
    searchKeys: ['product', 'reference', 'sku', 'id'],
    filters: [
      { key: 'type', label: 'Type' },
      { key: 'user', label: 'User' },
    ],
    tabsKey: 'type',
  },
  reports: {
    kind: 'dashboard',
    report: true,
    title: 'Inventory Reports',
    description: 'Valuation, turnover and stock movement summaries.',
    stats: inventoryStats,
    charts: [
      {
        title: 'Stock value by category',
        type: 'hbar',
        data: m
          .sumBy(
            m.products.map((p) => ({ ...p, value: p.stock * p.cost })),
            'category',
            'value'
          )
          .map((d) => ({ category: d.name, value: d.value })),
        x: 'category',
        series: [{ key: 'value', label: 'Value' }],
        format: 'money',
        span: 2,
      },
      {
        title: 'Stock status',
        type: 'donut',
        data: m
          .countBy(m.stockList, 'status')
          .map((d) => ({ status: d.name, items: d.value })),
        x: 'status',
        series: [{ key: 'items', label: 'Items' }],
      },
      {
        title: 'Movements per week',
        type: 'bar',
        data: movementTrend,
        x: 'week',
        series: [
          { key: 'in', label: 'Stock in' },
          { key: 'out', label: 'Stock out' },
        ],
        span: 3,
      },
    ],
  },
}
