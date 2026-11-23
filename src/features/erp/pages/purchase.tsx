import { useState } from 'react'
import { IconCheck, IconPlus, IconTrash } from '@tabler/icons-react'
import { toast } from 'sonner'
import { money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { SectionCard } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { products, purchaseOrders, suppliers, warehouses } from '../data/mock'

type Line = {
  id: number
  productId: string
  qty: number | ''
  cost: number | ''
}

export function CreatePurchase() {
  const [supplier, setSupplier] = useState('')
  const [warehouse, setWarehouse] = useState(warehouses[0].name)
  const [expected, setExpected] = useState('2026-12-05')
  const [lines, setLines] = useState<Line[]>([
    { id: 1, productId: products[0].id, qty: 20, cost: products[0].cost },
  ])
  const [taxRate, setTaxRate] = useState(5)
  const [discount, setDiscount] = useState<number | ''>('')
  const [shipping, setShipping] = useState<number | ''>('')
  const [error, setError] = useState('')

  const subtotal = lines.reduce(
    (s, l) => s + Number(l.qty || 0) * Number(l.cost || 0),
    0
  )
  const tax = Math.round((subtotal - Number(discount || 0)) * (taxRate / 100))
  const total = subtotal - Number(discount || 0) + tax + Number(shipping || 0)

  const update = (id: number, patch: Partial<Line>) =>
    setLines((all) => all.map((l) => (l.id === id ? { ...l, ...patch } : l)))

  const save = (status: 'Draft' | 'Ordered') => {
    if (!supplier) return setError('Select a supplier')
    if (
      !lines.length ||
      lines.some((l) => !l.qty || Number(l.qty) <= 0 || l.cost === '')
    )
      return setError('Every line needs a quantity and purchase price')
    setError('')
    toast.success(
      `PO-0341 ${status === 'Draft' ? 'saved as draft' : 'sent to supplier'}`,
      {
        description:
          status === 'Ordered'
            ? 'Stock is updated only when products are received.'
            : undefined,
      }
    )
  }

  return (
    <div className='grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start'>
      <div className='min-w-0 space-y-5'>
        <SectionCard title='Supplier & delivery'>
          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='po-sup'>
                Supplier <span className='text-destructive'>*</span>
              </Label>
              <Select value={supplier} onValueChange={setSupplier}>
                <SelectTrigger
                  id='po-sup'
                  className='w-full'
                  aria-invalid={!supplier && !!error}
                >
                  <SelectValue placeholder='Select supplier' />
                </SelectTrigger>
                <SelectContent>
                  {suppliers
                    .filter((s) => s.status === 'Active')
                    .map((s) => (
                      <SelectItem key={s.id} value={s.company}>
                        {s.company}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='po-wh'>Receive into</Label>
              <Select value={warehouse} onValueChange={setWarehouse}>
                <SelectTrigger id='po-wh' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {warehouses.map((w) => (
                    <SelectItem key={w.id} value={w.name}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='po-exp'>Expected date</Label>
              <Input
                id='po-exp'
                type='date'
                value={expected}
                onChange={(e) => setExpected(e.target.value)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title='Products'
          contentClassName='px-0 sm:px-0'
          action={
            <Button
              size='sm'
              variant='outline'
              onClick={() =>
                setLines((all) => [
                  ...all,
                  {
                    id: Date.now(),
                    productId: products[all.length % products.length].id,
                    qty: 10,
                    cost: products[all.length % products.length].cost,
                  },
                ])
              }
            >
              <IconPlus /> Add line
            </Button>
          }
        >
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[620px] text-sm'>
              <thead className='bg-muted/50 text-left'>
                <tr>
                  <th className='px-5 py-2 font-medium sm:px-6'>Product</th>
                  <th className='px-2 py-2 font-medium'>Qty</th>
                  <th className='px-2 py-2 font-medium'>Unit cost (৳)</th>
                  <th className='px-2 py-2 text-right font-medium'>
                    Line total
                  </th>
                  <th className='w-12 pr-5' />
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id} className='border-t'>
                    <td className='px-5 py-2 sm:px-6'>
                      <Select
                        value={l.productId}
                        onValueChange={(v) =>
                          update(l.id, {
                            productId: v,
                            cost: products.find((p) => p.id === v)!.cost,
                          })
                        }
                      >
                        <SelectTrigger className='w-full' aria-label='Product'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className='px-2 py-2'>
                      <Input
                        aria-label='Quantity'
                        type='number'
                        min={1}
                        className='w-20'
                        value={l.qty}
                        onChange={(e) =>
                          update(l.id, {
                            qty:
                              e.target.value === ''
                                ? ''
                                : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className='px-2 py-2'>
                      <Input
                        aria-label='Unit cost'
                        type='number'
                        min={0}
                        className='w-28'
                        value={l.cost}
                        onChange={(e) =>
                          update(l.id, {
                            cost:
                              e.target.value === ''
                                ? ''
                                : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className='px-2 py-2 text-right font-medium tabular-nums'>
                      {money(Number(l.qty || 0) * Number(l.cost || 0))}
                    </td>
                    <td className='pr-5'>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='size-8'
                        aria-label='Remove line'
                        disabled={lines.length === 1}
                        onClick={() =>
                          setLines((all) => all.filter((x) => x.id !== l.id))
                        }
                      >
                        <IconTrash className='size-4' />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title='Notes'>
          <Textarea
            rows={3}
            placeholder='Terms, packaging instructions…'
            aria-label='Purchase notes'
          />
        </SectionCard>
      </div>

      <aside className='bg-card space-y-4 rounded-2xl border p-5 lg:sticky lg:top-24'>
        <h2 className='font-semibold'>Summary</h2>
        <div className='grid grid-cols-3 gap-2'>
          <div className='space-y-1'>
            <Label htmlFor='po-disc' className='text-xs'>
              Discount
            </Label>
            <Input
              id='po-disc'
              type='number'
              min={0}
              value={discount}
              onChange={(e) =>
                setDiscount(e.target.value === '' ? '' : Number(e.target.value))
              }
            />
          </div>
          <div className='space-y-1'>
            <Label htmlFor='po-tax' className='text-xs'>
              Tax %
            </Label>
            <Input
              id='po-tax'
              type='number'
              min={0}
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
            />
          </div>
          <div className='space-y-1'>
            <Label htmlFor='po-ship' className='text-xs'>
              Freight
            </Label>
            <Input
              id='po-ship'
              type='number'
              min={0}
              value={shipping}
              onChange={(e) =>
                setShipping(e.target.value === '' ? '' : Number(e.target.value))
              }
            />
          </div>
        </div>
        <dl className='space-y-2 text-sm'>
          {[
            ['Subtotal', subtotal],
            ['Discount', -Number(discount || 0)],
            [`Tax (${taxRate}%)`, tax],
            ['Freight', Number(shipping || 0)],
          ].map(([k, v]) => (
            <div key={k as string} className='flex justify-between'>
              <dt className='text-muted-foreground'>{k}</dt>
              <dd className='tabular-nums'>{money(v as number)}</dd>
            </div>
          ))}
          <div className='flex justify-between border-t pt-2 text-base font-semibold'>
            <dt>Total</dt>
            <dd className='tabular-nums'>{money(total)}</dd>
          </div>
        </dl>
        {error && (
          <p role='alert' className='text-destructive text-sm'>
            {error}
          </p>
        )}
        <div className='grid grid-cols-2 gap-2'>
          <Button variant='outline' onClick={() => save('Draft')}>
            Save draft
          </Button>
          <Button onClick={() => save('Ordered')}>Place order</Button>
        </div>
        <p className='text-muted-foreground text-xs'>
          Workflow: Draft → Ordered → Partially Received → Received.
        </p>
      </aside>
    </div>
  )
}

export function ReceiveProducts() {
  const open = purchaseOrders.filter(
    (p) => p.status === 'Ordered' || p.status === 'Partially Received'
  )
  const [poId, setPoId] = useState(open[0]?.id ?? '')
  const po = open.find((p) => p.id === poId)
  const lines = products
    .slice(
      Number(poId.slice(3)) % 20,
      (Number(poId.slice(3)) % 20) + Math.min(5, po?.items ?? 3)
    )
    .map((p, i) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      ordered: 20 + i * 10,
      previously: po?.status === 'Partially Received' && i < 2 ? 10 : 0,
    }))
  const [received, setReceived] = useState<Record<string, number | ''>>({})
  const [damaged, setDamaged] = useState<Record<string, number | ''>>({})
  const [confirm, setConfirm] = useState(false)

  const totalNow = lines.reduce(
    (s, l) => s + Number(received[l.id] || 0) - Number(damaged[l.id] || 0),
    0
  )
  const complete = lines.every(
    (l) => l.previously + Number(received[l.id] || 0) >= l.ordered
  )
  const over = lines.some(
    (l) => l.previously + Number(received[l.id] || 0) > l.ordered
  )

  return (
    <div className='space-y-5'>
      <div className='bg-card flex flex-wrap items-end gap-4 rounded-2xl border p-5'>
        <div className='w-full space-y-1.5 sm:w-72'>
          <Label htmlFor='rcv-po'>Purchase order</Label>
          <Select
            value={poId}
            onValueChange={(v) => {
              setPoId(v)
              setReceived({})
              setDamaged({})
            }}
          >
            <SelectTrigger id='rcv-po' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {open.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.id} · {p.supplier}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {po && (
          <div className='flex flex-wrap items-center gap-x-6 gap-y-1 text-sm'>
            <span>
              <span className='text-muted-foreground'>Warehouse:</span>{' '}
              {po.warehouse}
            </span>
            <span>
              <span className='text-muted-foreground'>Total:</span>{' '}
              {money(po.total)}
            </span>
            <StatusBadge status={po.status} />
          </div>
        )}
      </div>

      <SectionCard
        title='Receive quantities'
        description='Only accepted units (received − damaged) are added to stock.'
        contentClassName='px-0 sm:px-0'
      >
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[640px] text-sm'>
            <thead className='bg-muted/50 text-left'>
              <tr>
                <th className='px-5 py-2 font-medium sm:px-6'>Product</th>
                <th className='px-2 py-2 text-right font-medium'>Ordered</th>
                <th className='px-2 py-2 text-right font-medium'>
                  Received before
                </th>
                <th className='px-2 py-2 font-medium'>Receiving now</th>
                <th className='px-2 py-2 font-medium'>Damaged</th>
                <th className='px-5 py-2 text-right font-medium'>Remaining</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => {
                const remaining =
                  l.ordered - l.previously - Number(received[l.id] || 0)
                return (
                  <tr key={l.id} className='border-t'>
                    <td className='px-5 py-2 sm:px-6'>
                      <p className='font-medium'>{l.name}</p>
                      <p className='text-muted-foreground font-mono text-[11px]'>
                        {l.sku}
                      </p>
                    </td>
                    <td className='px-2 py-2 text-right tabular-nums'>
                      {l.ordered}
                    </td>
                    <td className='px-2 py-2 text-right tabular-nums'>
                      {l.previously}
                    </td>
                    <td className='px-2 py-2'>
                      <Input
                        aria-label={`Receiving ${l.name}`}
                        type='number'
                        min={0}
                        className='w-24'
                        value={received[l.id] ?? ''}
                        onChange={(e) =>
                          setReceived((s) => ({
                            ...s,
                            [l.id]:
                              e.target.value === ''
                                ? ''
                                : Number(e.target.value),
                          }))
                        }
                      />
                    </td>
                    <td className='px-2 py-2'>
                      <Input
                        aria-label={`Damaged ${l.name}`}
                        type='number'
                        min={0}
                        className='w-20'
                        value={damaged[l.id] ?? ''}
                        onChange={(e) =>
                          setDamaged((s) => ({
                            ...s,
                            [l.id]:
                              e.target.value === ''
                                ? ''
                                : Number(e.target.value),
                          }))
                        }
                      />
                    </td>
                    <td
                      className={cn(
                        'px-5 py-2 text-right font-medium tabular-nums',
                        remaining < 0 && 'text-destructive'
                      )}
                    >
                      {remaining}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3 border-t px-5 pt-4 sm:px-6'>
          <p className='text-sm'>
            Adding <strong className='tabular-nums'>{totalNow}</strong> units to
            stock →{' '}
            <StatusBadge
              status={complete ? 'Received' : 'Partially Received'}
            />
          </p>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              onClick={() =>
                setReceived(
                  Object.fromEntries(
                    lines.map((l) => [l.id, l.ordered - l.previously])
                  )
                )
              }
            >
              Receive all
            </Button>
            <Button
              disabled={totalNow <= 0 || over}
              onClick={() => setConfirm(true)}
            >
              <IconCheck /> Confirm receipt
            </Button>
          </div>
        </div>
        {over && (
          <p
            role='alert'
            className='text-destructive px-5 pt-2 text-sm sm:px-6'
          >
            Received quantity exceeds the ordered quantity.
          </p>
        )}
      </SectionCard>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Receive ${totalNow} units for ${poId}?`}
        desc='Stock In movements will be recorded for each line in a single transaction. This cannot be undone — use a purchase return to reverse.'
        confirmText='Receive'
        handleConfirm={() => {
          setConfirm(false)
          toast.success(
            `${poId} ${complete ? 'fully received' : 'partially received'}`,
            { description: `${totalNow} units added to ${po?.warehouse}` }
          )
          setReceived({})
          setDamaged({})
        }}
      />
    </div>
  )
}
