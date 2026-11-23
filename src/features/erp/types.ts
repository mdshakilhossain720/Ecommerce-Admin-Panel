import type { StatCardProps } from '@/components/stat-card'

export type Row = Record<string, unknown> & { id: string }

export type CellType =
  | 'text'
  | 'strong'
  | 'mono'
  | 'money'
  | 'number'
  | 'signed'
  | 'percent'
  | 'date'
  | 'datetime'
  | 'status'
  | 'person'
  | 'product'
  | 'progress'
  | 'bool'
  | 'rating'
  | 'tags'

export interface ColumnSpec {
  key: string
  label: string
  type?: CellType
  /** Hide below the md breakpoint to keep tables usable on phones. */
  hideOnMobile?: boolean
  align?: 'right'
  /** For `progress`: key holding the max value. */
  maxKey?: string
}

export type FieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'password'
  | 'number'
  | 'money'
  | 'textarea'
  | 'select'
  | 'switch'
  | 'date'
  | 'color'
  | 'file'

export interface FieldSpec {
  name: string
  label: string
  type?: FieldType
  options?: readonly string[]
  required?: boolean
  placeholder?: string
  help?: string
  defaultValue?: string | number | boolean
  full?: boolean
}

export interface ChartSpec {
  title: string
  description?: string
  type: 'bar' | 'stacked' | 'area' | 'line' | 'donut' | 'hbar'
  data: Record<string, string | number>[]
  x: string
  series: { key: string; label: string }[]
  format?: 'money' | 'number'
  span?: 1 | 2 | 3
}

export interface MiniTableSpec {
  title: string
  rows: Row[]
  columns: ColumnSpec[]
  href?: string
  span?: 1 | 2 | 3
}

interface BaseSpec {
  title: string
  description: string
}

export interface TableSpec extends BaseSpec {
  kind: 'table'
  rows: Row[]
  columns: ColumnSpec[]
  searchKeys: string[]
  filters?: { key: string; label: string }[]
  stats?: StatCardProps[]
  /** Enables Add / Edit dialogs. */
  form?: { entity: string; fields: FieldSpec[] }
  /** Show status tabs above the table, e.g. order lifecycle. */
  tabsKey?: string
  /** Fix the table to these values of a key (e.g. Pending Orders). */
  preset?: { key: string; values: string[] }
  rowHref?: (row: Row) => string
  /** Extra one-click row action, e.g. "Verify payment". */
  rowAction?: { label: string; toast: string }
}

export interface DashboardSpec extends BaseSpec {
  kind: 'dashboard'
  /** Reports get date range, Excel/CSV export, PDF and print actions. */
  report?: boolean
  stats: StatCardProps[]
  charts: ChartSpec[]
  tables?: MiniTableSpec[]
}

export interface SettingsSpec extends BaseSpec {
  kind: 'settings'
  /** Defaults to "Save changes". */
  submitLabel?: string
  sections: { title: string; description?: string; fields: FieldSpec[] }[]
}

export interface CustomSpec extends BaseSpec {
  kind: 'custom'
  component: React.ComponentType
}

export type PageSpec = TableSpec | DashboardSpec | SettingsSpec | CustomSpec
