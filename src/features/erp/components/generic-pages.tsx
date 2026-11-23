import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  IconArrowLeft,
  IconArrowRight,
  IconChartBar,
  IconDeviceFloppy,
  IconDownload,
  IconFileTypePdf,
  IconLayoutDashboard,
  IconMapSearch,
  IconPackage,
  IconPrinter,
  IconShoppingCart,
  IconUsers,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SectionCard } from '@/components/section-card'
import { StatCard } from '@/components/stat-card'
import type {
  DashboardSpec,
  MiniTableSpec,
  SettingsSpec,
  TableSpec,
} from '../types'
import { Cell } from './cells'
import { ChartCard } from './charts'
import { DateRangeFilter, type RangePreset } from './date-range-filter'
import { FieldGrid, defaultValues, validate } from './form-fields'
import type { Crumb } from './page-shell'
import { PageShell } from './page-shell'
import { ResourceTable } from './resource-table'

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export function StatGrid({ stats }: { stats: DashboardSpec['stats'] }) {
  if (!stats.length) return null
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-3 sm:gap-4',
        stats.length >= 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'
      )}
    >
      {stats.map((s) => (
        <StatCard key={s.title} {...s} />
      ))}
    </div>
  )
}

export function TablePage({
  spec,
  crumbs,
}: {
  spec: TableSpec
  crumbs: Crumb[]
}) {
  const rows = spec.preset
    ? spec.rows.filter((r) =>
        spec.preset!.values.includes(String(r[spec.preset!.key]))
      )
    : spec.rows
  return (
    <PageShell
      title={spec.title}
      description={spec.description}
      crumbs={crumbs}
    >
      {spec.stats && <StatGrid stats={spec.stats} />}
      <ResourceTable
        key={spec.title}
        rows={rows}
        columns={spec.columns}
        searchKeys={spec.searchKeys}
        filters={spec.filters}
        tabsKey={spec.tabsKey}
        form={spec.form}
        rowHref={spec.rowHref}
        rowAction={spec.rowAction}
        exportName={slug(spec.title)}
      />
    </PageShell>
  )
}

export function MiniTable({ spec }: { spec: MiniTableSpec }) {
  return (
    <SectionCard
      title={spec.title}
      className={cn(
        spec.span === 2 && 'lg:col-span-2',
        spec.span === 3 && 'lg:col-span-3'
      )}
      contentClassName='px-0 pb-2 sm:px-0 sm:pb-2'
      action={
        spec.href && (
          <Button asChild variant='ghost' size='sm' className='text-primary'>
            <Link to={spec.href as '/'}>
              View all <IconArrowRight />
            </Link>
          </Button>
        )
      }
    >
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            {spec.columns.map((c, i) => (
              <TableHead
                key={c.key}
                className={cn(
                  i === 0 && 'pl-5 sm:pl-6',
                  i === spec.columns.length - 1 && 'pr-5 sm:pr-6',
                  c.align === 'right' && 'text-right',
                  c.hideOnMobile && 'hidden md:table-cell'
                )}
              >
                {c.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {spec.rows.map((r) => (
            <TableRow key={r.id}>
              {spec.columns.map((c, i) => (
                <TableCell
                  key={c.key}
                  className={cn(
                    i === 0 && 'pl-5 sm:pl-6',
                    i === spec.columns.length - 1 && 'pr-5 sm:pr-6',
                    c.align === 'right' && 'text-right',
                    c.hideOnMobile && 'hidden md:table-cell'
                  )}
                >
                  <Cell spec={c} row={r} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  )
}

export function ReportActions({ spec }: { spec: DashboardSpec }) {
  const exportAll = (kind: 'Excel' | 'CSV') => {
    const rows = spec.charts[0]?.data ?? []
    downloadCsv(slug(spec.title), rows)
    toast.success(`${spec.title} exported (${kind})`)
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='outline' className='rounded-xl'>
            <IconDownload /> Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuItem onClick={() => exportAll('Excel')}>
            <IconDownload /> Excel (.csv)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => window.print()}>
            <IconFileTypePdf /> PDF (print to PDF)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant='outline'
        className='rounded-xl'
        onClick={() => window.print()}
      >
        <IconPrinter /> Print
      </Button>
    </>
  )
}

export function DashboardPage({
  spec,
  crumbs,
}: {
  spec: DashboardSpec
  crumbs: Crumb[]
}) {
  const [range, setRange] = useState<RangePreset>('This Month')
  return (
    <PageShell
      title={spec.title}
      description={spec.description}
      crumbs={crumbs}
      actions={spec.report ? <ReportActions spec={spec} /> : undefined}
    >
      <div
        className='flex flex-wrap items-center justify-between gap-3'
        data-print-hide
      >
        <DateRangeFilter value={range} onChange={setRange} />
        <p className='text-muted-foreground text-xs'>
          Showing: <span className='text-foreground font-medium'>{range}</span>
        </p>
      </div>
      <StatGrid stats={spec.stats} />
      <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5'>
        {spec.charts.map((c) => (
          <ChartCard key={c.title} spec={c} />
        ))}
        {spec.tables?.map((t) => <MiniTable key={t.title} spec={t} />)}
      </div>
    </PageShell>
  )
}

export function SettingsPage({
  spec,
  crumbs,
}: {
  spec: SettingsSpec
  crumbs: Crumb[]
}) {
  const all = spec.sections.flatMap((s) => s.fields)
  const [values, setValues] = useState(() => defaultValues(all))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(all, values)
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setDirty(false)
    toast.success(
      spec.submitLabel ? `${spec.submitLabel} — done` : `${spec.title} saved`
    )
  }

  return (
    <PageShell
      title={spec.title}
      description={spec.description}
      crumbs={crumbs}
    >
      <form onSubmit={save} noValidate className='space-y-5'>
        {spec.sections.map((section) => (
          <section
            key={section.title}
            className='bg-card grid gap-5 rounded-2xl border p-5 sm:p-6 lg:grid-cols-[240px_1fr] lg:gap-10'
          >
            <div className='space-y-1'>
              <h2 className='font-semibold'>{section.title}</h2>
              {section.description && (
                <p className='text-muted-foreground text-sm'>
                  {section.description}
                </p>
              )}
            </div>
            <FieldGrid
              fields={section.fields}
              values={values}
              errors={errors}
              onChange={(name, v) => {
                setValues((s) => ({ ...s, [name]: v }))
                setDirty(true)
              }}
            />
          </section>
        ))}
        <div className='bg-background/90 sticky bottom-0 flex items-center justify-end gap-3 border-t py-4 backdrop-blur'>
          {dirty && (
            <span className='text-muted-foreground mr-auto text-sm'>
              Unsaved changes
            </span>
          )}
          <Button
            type='button'
            variant='outline'
            disabled={!dirty}
            onClick={() => {
              setValues(defaultValues(all))
              setErrors({})
              setDirty(false)
            }}
          >
            Discard
          </Button>
          <Button type='submit'>
            <IconDeviceFloppy /> {spec.submitLabel ?? 'Save changes'}
          </Button>
        </div>
      </form>
    </PageShell>
  )
}

const quickLinks = [
  { label: 'All Orders', href: '/orders/all', icon: IconShoppingCart },
  { label: 'All Products', href: '/catalog/products', icon: IconPackage },
  { label: 'Customers', href: '/customers/all', icon: IconUsers },
  { label: 'Reports', href: '/reports/sales', icon: IconChartBar },
]

/** Friendly 404 for unknown admin pages, with ways back into the app. */
export function NotFoundModule() {
  return (
    <PageShell title='Page not found' crumbs={[{ label: 'Not found' }]}>
      <div className='bg-card flex flex-col items-center rounded-2xl border px-6 py-12 text-center sm:py-16'>
        <span className='bg-accent text-accent-foreground flex size-16 items-center justify-center rounded-2xl'>
          <IconMapSearch className='size-8' aria-hidden />
        </span>
        <p className='text-primary mt-6 text-sm font-semibold tracking-wider'>
          404
        </p>
        <h2 className='mt-1 text-2xl font-semibold tracking-tight'>
          We couldn’t find that page
        </h2>
        <p className='text-muted-foreground mt-2 max-w-md text-sm'>
          The link may be outdated, or the page was moved. Try one of these
          instead, or press{' '}
          <kbd className='bg-muted rounded border px-1.5 py-0.5 font-mono text-xs'>
            ⌘K
          </kbd>{' '}
          to search.
        </p>
        <div className='mt-8 grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4'>
          {quickLinks.map((q) => (
            <Link
              key={q.href}
              to={q.href as '/'}
              className='hover:border-primary hover:bg-accent/50 flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors'
            >
              <q.icon className='text-primary size-5' aria-hidden />
              {q.label}
            </Link>
          ))}
        </div>
        <div className='mt-8 flex flex-wrap justify-center gap-2'>
          <Button variant='outline' onClick={() => window.history.back()}>
            <IconArrowLeft /> Go back
          </Button>
          <Button asChild>
            <Link to='/'>
              <IconLayoutDashboard /> Back to dashboard
            </Link>
          </Button>
        </div>
      </div>
    </PageShell>
  )
}
