import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type RowSelectionState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  IconDots,
  IconDownload,
  IconEye,
  IconInbox,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { DataTableColumnHeader } from '@/components/data-table/column-header'
import { DataTableFacetedFilter } from '@/components/data-table/faceted-filter'
import { DataTablePagination } from '@/components/data-table/pagination'
import { DataTableViewOptions } from '@/components/data-table/view-options'
import type { ColumnSpec, FieldSpec, Row } from '../types'
import { Cell, cellText } from './cells'
import { FormDialog } from './form-dialog'

const inList: FilterFn<Row> = (row, id, value: string[]) =>
  !value?.length || value.includes(String(row.getValue(id)))

export interface ResourceTableProps {
  rows: Row[]
  columns: ColumnSpec[]
  searchKeys: string[]
  filters?: { key: string; label: string }[]
  tabsKey?: string
  form?: { entity: string; fields: FieldSpec[] }
  rowHref?: (row: Row) => string
  rowAction?: { label: string; toast: string }
  exportName: string
  pageSize?: number
}

export function ResourceTable({
  rows: initialRows,
  columns: specs,
  searchKeys,
  filters = [],
  tabsKey,
  form,
  rowHref,
  rowAction,
  exportName,
  pageSize = 10,
}: ResourceTableProps) {
  const navigate = useNavigate()
  const [rows, setRows] = useState(initialRows)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('All')
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [editing, setEditing] = useState<Row | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<Row[] | null>(null)

  const entity = form?.entity ?? 'record'
  const statusKey = specs.find((s) => s.type === 'status')?.key

  const tabs = useMemo(() => {
    if (!tabsKey) return []
    const counts = new Map<string, number>()
    rows.forEach((r) => {
      const k = String(r[tabsKey])
      counts.set(k, (counts.get(k) ?? 0) + 1)
    })
    return [['All', rows.length] as const, ...counts.entries()]
  }, [rows, tabsKey])

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter(
      (r) =>
        (!tabsKey || tab === 'All' || String(r[tabsKey]) === tab) &&
        (!q ||
          searchKeys.some((k) =>
            String(r[k] ?? '')
              .toLowerCase()
              .includes(q)
          ))
    )
  }, [rows, search, searchKeys, tab, tabsKey])

  const columns = useMemo<ColumnDef<Row>[]>(() => {
    const select: ColumnDef<Row> = {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label='Select all on page'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Select ${row.original.id}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    }
    const data: ColumnDef<Row>[] = specs.map((s) => ({
      id: s.key,
      accessorFn: (r) => {
        const v = r[s.key]
        return Array.isArray(v) ? v.join(', ') : v
      },
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={s.label}
          className={s.align === 'right' ? 'justify-end' : undefined}
        />
      ),
      cell: ({ row }) => (
        <div className={cn(s.align === 'right' && 'text-right')}>
          <Cell spec={s} row={row.original} />
        </div>
      ),
      filterFn: inList,
      meta: { className: s.hideOnMobile ? 'hidden md:table-cell' : '' },
    }))
    const actions: ColumnDef<Row> = {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              size='icon'
              className='size-8'
              onClick={(e) => e.stopPropagation()}
              aria-label={`Actions for ${row.original.id}`}
            >
              <IconDots className='size-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            {rowHref && (
              <DropdownMenuItem
                onClick={() => navigate({ to: rowHref(row.original) as '/' })}
              >
                <IconEye /> View details
              </DropdownMenuItem>
            )}
            {rowAction && (
              <DropdownMenuItem
                onClick={() =>
                  toast.success(`${rowAction.toast} · ${row.original.id}`)
                }
              >
                <IconEye /> {rowAction.label}
              </DropdownMenuItem>
            )}
            {form && (
              <DropdownMenuItem onClick={() => setEditing(row.original)}>
                <IconPencil /> Edit
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant='destructive'
              onClick={() => setDeleting([row.original])}
            >
              <IconTrash /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    }
    return [select, ...data, actions]
  }, [specs, form, rowHref, rowAction, navigate])

  const table = useReactTable({
    data: visibleRows,
    columns,
    state: { sorting, columnFilters, rowSelection },
    initialState: { pagination: { pageSize } },
    getRowId: (r) => r.id,
    enableRowSelection: true,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const selected = table.getSelectedRowModel().rows.map((r) => r.original)
  const filtered = columnFilters.length > 0 || search !== ''

  const exportRows = (list: Row[]) => {
    downloadCsv(
      exportName,
      list.map((r) =>
        Object.fromEntries(specs.map((s) => [s.key, cellText(s, r)]))
      ),
      specs.map((s) => ({ key: s.key, label: s.label }))
    )
    toast.success(`Exported ${list.length} rows to CSV`)
  }

  const statusOptions = statusKey
    ? [...new Set(rows.map((r) => String(r[statusKey])))]
    : []

  return (
    <div className='bg-card min-w-0 rounded-2xl border'>
      {tabs.length > 0 && (
        <div
          role='tablist'
          aria-label='Filter by status'
          className='no-scrollbar flex gap-1 overflow-x-auto border-b px-3 pt-3'
        >
          {tabs.map(([name, count]) => (
            <button
              key={name}
              role='tab'
              aria-selected={tab === name}
              onClick={() => {
                setTab(name)
                table.setPageIndex(0)
              }}
              className={cn(
                '-mb-px flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-sm whitespace-nowrap transition-colors',
                tab === name
                  ? 'border-primary text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground border-transparent'
              )}
            >
              {name}
              <span className='bg-muted rounded-full px-1.5 text-[11px] tabular-nums'>
                {count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className='flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4'>
        <div className='flex flex-1 flex-wrap items-center gap-2'>
          <div className='relative w-full sm:w-64'>
            <IconSearch className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                table.setPageIndex(0)
              }}
              placeholder={`Search ${exportName.replace(/-/g, ' ')}…`}
              className='h-9 pl-8'
              aria-label='Search'
            />
          </div>
          {filters.map((f) => {
            const column = table.getColumn(f.key)
            if (!column) return null
            const options = [...new Set(rows.map((r) => String(r[f.key])))]
              .sort()
              .map((v) => ({ label: v, value: v }))
            return (
              <DataTableFacetedFilter
                key={f.key}
                column={column}
                title={f.label}
                options={options}
              />
            )
          })}
          {filtered && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => {
                setSearch('')
                table.resetColumnFilters()
              }}
            >
              Reset <IconX />
            </Button>
          )}
        </div>
        <div className='flex items-center gap-2'>
          <DataTableViewOptions table={table} />
          <Button
            variant='outline'
            size='sm'
            className='h-8'
            onClick={() =>
              exportRows(
                table.getFilteredRowModel().rows.map((r) => r.original)
              )
            }
          >
            <IconDownload /> Export
          </Button>
          {form && (
            <Button size='sm' className='h-8' onClick={() => setCreating(true)}>
              <IconPlus /> Add {entity}
            </Button>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div className='bg-accent/60 flex flex-wrap items-center gap-2 border-y px-4 py-2 text-sm'>
          <span className='font-medium'>{selected.length} selected</span>
          <span className='text-muted-foreground'>·</span>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => exportRows(selected)}
          >
            <IconDownload /> Export
          </Button>
          {statusKey && statusOptions.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm'>
                  Update status
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Set status to</DropdownMenuLabel>
                {statusOptions.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => {
                      const ids = new Set(selected.map((r) => r.id))
                      setRows((all) =>
                        all.map((r) =>
                          ids.has(r.id) ? { ...r, [statusKey]: s } : r
                        )
                      )
                      setRowSelection({})
                      toast.success(`${ids.size} ${entity}(s) set to ${s}`)
                    }}
                  >
                    {s}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button
            variant='ghost'
            size='sm'
            className='text-destructive hover:text-destructive'
            onClick={() => setDeleting(selected)}
          >
            <IconTrash /> Delete
          </Button>
          <Button
            variant='ghost'
            size='sm'
            className='ml-auto'
            onClick={() => setRowSelection({})}
          >
            Clear
          </Button>
        </div>
      )}

      {/* Table */}
      <Table>
        <TableHeader className='bg-muted/40'>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className='hover:bg-transparent'>
              {hg.headers.map((h) => (
                <TableHead
                  key={h.id}
                  className={cn(
                    'first:w-10 first:pl-4 last:w-12 last:pr-4',
                    h.column.columnDef.meta?.className
                  )}
                >
                  {h.isPlaceholder
                    ? null
                    : flexRender(h.column.columnDef.header, h.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className={cn(rowHref && 'cursor-pointer')}
                onClick={() =>
                  rowHref && navigate({ to: rowHref(row.original) as '/' })
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'first:pl-4 last:pr-4',
                      cell.column.columnDef.meta?.className
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className='hover:bg-transparent'>
              <TableCell colSpan={columns.length} className='h-48'>
                <div className='text-muted-foreground flex flex-col items-center gap-2 text-center'>
                  <span className='bg-muted flex size-12 items-center justify-center rounded-full'>
                    <IconInbox className='size-6' />
                  </span>
                  <p className='text-foreground font-medium'>
                    No results found
                  </p>
                  <p className='text-sm'>
                    {filtered
                      ? 'Try a different search or clear the filters.'
                      : `No ${entity}s yet.`}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className='border-t p-3 sm:p-4'>
        <DataTablePagination table={table} />
      </div>

      {form && (
        <FormDialog
          open={creating || !!editing}
          onOpenChange={(o) => {
            if (!o) {
              setCreating(false)
              setEditing(null)
            }
          }}
          entity={entity}
          fields={form.fields}
          initial={editing ?? undefined}
          onSubmit={(values) => {
            if (editing) {
              setRows((all) =>
                all.map((r) => (r.id === editing.id ? { ...r, ...values } : r))
              )
              toast.success(`${entity} updated`)
            } else {
              const id = `NEW-${String(rows.length + 1).padStart(3, '0')}`
              setRows((all) => [
                { ...values, id, date: new Date().toISOString() } as Row,
                ...all,
              ])
              toast.success(`${entity} created`)
            }
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        destructive
        title={
          deleting && deleting.length > 1
            ? `Delete ${deleting.length} ${entity}s?`
            : `Delete ${entity}?`
        }
        desc={
          deleting?.length === 1
            ? `“${String(deleting[0].name ?? deleting[0].title ?? deleting[0].id)}” will be permanently removed. This cannot be undone.`
            : 'The selected records will be permanently removed. This cannot be undone.'
        }
        confirmText='Delete'
        handleConfirm={() => {
          const ids = new Set(deleting?.map((r) => r.id))
          setRows((all) => all.filter((r) => !ids.has(r.id)))
          setRowSelection({})
          toast.success(
            `Deleted ${ids.size} ${entity}${ids.size > 1 ? 's' : ''}`
          )
          setDeleting(null)
        }}
      />
    </div>
  )
}
