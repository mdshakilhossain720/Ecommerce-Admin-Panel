import type { ColumnSpec, PageSpec, Row } from '../types'

export type SectionRegistry = Record<string, PageSpec>

/** Mock collections are plain typed objects; tables consume them as rows. */
export const rows = <T extends { id: string }>(list: readonly T[]) =>
  list as unknown as Row[]

export const c = (
  key: string,
  label: string,
  type?: ColumnSpec['type'],
  extra: Partial<ColumnSpec> = {}
): ColumnSpec => ({ key, label, type, ...extra })

export const money = (key: string, label: string) =>
  c(key, label, 'money', { align: 'right' })

export const sum = <T>(list: readonly T[], fn: (x: T) => number) =>
  list.reduce((s, x) => s + fn(x), 0)

export const pct = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 1000) / 10 : 0
