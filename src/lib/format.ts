/** Store currency is BDT. Uses Bangladeshi digit grouping (12,45,800). */
export const CURRENCY = '৳'

export function money(value: number, opts: { compact?: boolean } = {}) {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  if (opts.compact) {
    if (abs >= 1e7) return `${sign}${CURRENCY}${trim(abs / 1e7)}Cr`
    if (abs >= 1e5) return `${sign}${CURRENCY}${trim(abs / 1e5)}L`
    if (abs >= 1e3) return `${sign}${CURRENCY}${trim(abs / 1e3)}K`
  }
  return `${sign}${CURRENCY}${abs.toLocaleString('en-IN', {
    maximumFractionDigits: abs % 1 ? 2 : 0,
  })}`
}

export function num(value: number, opts: { compact?: boolean } = {}) {
  if (opts.compact && Math.abs(value) >= 1000) {
    if (Math.abs(value) >= 1e5) return `${trim(value / 1e5)}L`
    return `${trim(value / 1e3)}K`
  }
  return value.toLocaleString('en-IN')
}

export function date(value: string | Date, withTime = false) {
  const d = typeof value === 'string' ? new Date(value) : value
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

function trim(n: number) {
  return n.toFixed(n >= 100 ? 0 : 1).replace(/\.0$/, '')
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/** Download rows as a CSV file (client-side export). */
export function downloadCsv(
  filename: string,
  rows: Record<string, unknown>[],
  columns?: { key: string; label: string }[]
) {
  if (!rows.length) return
  const cols =
    columns ?? Object.keys(rows[0]).map((key) => ({ key, label: key }))
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = [
    cols.map((c) => escape(c.label)).join(','),
    ...rows.map((r) => cols.map((c) => escape(r[c.key])).join(',')),
  ].join('\n')
  const url = URL.createObjectURL(
    new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
