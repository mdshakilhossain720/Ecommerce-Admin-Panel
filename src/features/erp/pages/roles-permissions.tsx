import { useState } from 'react'
import { IconDeviceFloppy, IconLock, IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { roles } from '../data/mock'
import { sections } from '../nav'

const actions = ['View', 'Create', 'Edit', 'Delete'] as const
type Matrix = Record<string, Record<(typeof actions)[number], boolean>>

const modules = sections.map((s) => s.title)

/** Sensible starting permissions per role. */
function preset(role: string): Matrix {
  const all = (v: boolean) => ({ View: v, Create: v, Edit: v, Delete: v })
  const viewOnly = { View: true, Create: false, Edit: false, Delete: false }
  const scope: Record<string, string[]> = {
    'Inventory Manager': ['Catalog', 'Inventory', 'Purchases'],
    'Order Manager': ['Orders', 'Shipping & Delivery', 'Returns & Refunds'],
    'Sales Manager': ['Discounts & Promotions', 'Marketing', 'Website / CMS'],
    'Warehouse Manager': ['Inventory'],
    Accountant: ['Payments', 'Returns & Refunds', 'Purchases'],
    'Customer Support': ['Customers'],
  }
  return Object.fromEntries(
    modules.map((mod) => {
      if (role === 'Super Admin') return [mod, all(true)]
      if (role === 'Admin')
        return [mod, mod === 'Staff & Access' ? viewOnly : all(true)]
      if (scope[role]?.includes(mod))
        return [mod, { ...all(true), Delete: role !== 'Warehouse Manager' }]
      if (
        mod === 'Dashboard' ||
        mod === 'Reports & Analytics' ||
        (role === 'Customer Support' && mod === 'Orders')
      )
        return [mod, viewOnly]
      return [mod, all(false)]
    })
  ) as Matrix
}

export function RolesPermissions() {
  const [roleName, setRoleName] = useState(roles[2].name)
  const [matrices, setMatrices] = useState<Record<string, Matrix>>(() =>
    Object.fromEntries(roles.map((r) => [r.name, preset(r.name)]))
  )
  const matrix = matrices[roleName]
  const locked = roleName === 'Super Admin'

  const toggle = (mod: string, act: (typeof actions)[number], v: boolean) =>
    setMatrices((all) => {
      const row = { ...all[roleName][mod], [act]: v }
      // Any write permission implies view; removing view removes everything.
      if (act !== 'View' && v) row.View = true
      if (act === 'View' && !v) actions.forEach((a) => (row[a] = false))
      return { ...all, [roleName]: { ...all[roleName], [mod]: row } }
    })

  const granted = Object.values(matrix).reduce(
    (s, r) => s + actions.filter((a) => r[a]).length,
    0
  )

  return (
    <div className='grid gap-5 lg:grid-cols-[280px_1fr] lg:items-start'>
      <aside className='bg-card rounded-2xl border p-2'>
        <div className='flex items-center justify-between px-3 py-2'>
          <h2 className='text-sm font-semibold'>Roles</h2>
          <Button
            size='sm'
            variant='ghost'
            onClick={() => toast.info('New role dialog')}
          >
            <IconPlus /> New
          </Button>
        </div>
        <ul className='space-y-0.5'>
          {roles.map((r) => (
            <li key={r.id}>
              <button
                onClick={() => setRoleName(r.name)}
                aria-current={roleName === r.name}
                className={cn(
                  'w-full rounded-xl px-3 py-2.5 text-left transition-colors',
                  roleName === r.name
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-muted'
                )}
              >
                <span className='flex items-center justify-between gap-2 text-sm font-medium'>
                  {r.name}
                  <span className='text-muted-foreground text-xs font-normal'>
                    {r.users} {r.users === 1 ? 'user' : 'users'}
                  </span>
                </span>
                <span className='text-muted-foreground line-clamp-1 text-xs'>
                  {r.description}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className='bg-card min-w-0 rounded-2xl border'>
        <header className='flex flex-wrap items-center gap-3 border-b p-4 sm:p-5'>
          <div className='mr-auto'>
            <h2 className='flex items-center gap-2 font-semibold'>
              {roleName}
              {locked && (
                <Badge variant='secondary'>
                  <IconLock className='size-3' /> System role
                </Badge>
              )}
            </h2>
            <p className='text-muted-foreground text-sm'>
              {granted} of {modules.length * actions.length} permissions
              granted. Enforced by the API on every request.
            </p>
          </div>
          <Button
            variant='outline'
            disabled={locked}
            onClick={() =>
              setMatrices((a) => ({ ...a, [roleName]: preset(roleName) }))
            }
          >
            Reset
          </Button>
          <Button
            disabled={locked}
            onClick={() => toast.success(`Permissions for ${roleName} saved`)}
          >
            <IconDeviceFloppy /> Save
          </Button>
        </header>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[560px] text-sm'>
            <thead className='bg-muted/40'>
              <tr>
                <th className='px-5 py-2.5 text-left font-medium'>Module</th>
                {actions.map((a) => (
                  <th key={a} className='px-3 py-2.5 text-center font-medium'>
                    {a}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((mod) => (
                <tr key={mod} className='hover:bg-muted/30 border-t'>
                  <td className='px-5 py-2.5 font-medium'>{mod}</td>
                  {actions.map((a) => (
                    <td key={a} className='px-3 py-2.5 text-center'>
                      <Checkbox
                        checked={matrix[mod][a]}
                        disabled={locked}
                        onCheckedChange={(v) => toggle(mod, a, !!v)}
                        aria-label={`${a} ${mod}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
