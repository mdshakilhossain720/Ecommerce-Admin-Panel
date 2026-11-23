import { useMemo, useState } from 'react'
import { IconArrowRight, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'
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
import { MiniTable } from '../components/generic-pages'
import { products, stockMovements, warehouses } from '../data/mock'
import { c } from '../registry/helpers'
import type { Row } from '../types'

type Mode = 'in' | 'out' | 'transfer' | 'adjustment'

const copy: Record<Mode, { type: string; verb: string; reasons: string[] }> = {
  in: {
    type: 'Stock In',
    verb: 'Receive stock',
    reasons: [
      'Purchase order',
      'Customer return (inspected)',
      'Opening balance',
      'Production',
    ],
  },
  out: {
    type: 'Stock Out',
    verb: 'Remove stock',
    reasons: ['Damaged', 'Expired', 'Sample / marketing', 'Internal use'],
  },
  transfer: {
    type: 'Transfer',
    verb: 'Transfer stock',
    reasons: ['Rebalancing', 'Regional demand', 'Warehouse closure'],
  },
  adjustment: {
    type: 'Adjustment',
    verb: 'Apply adjustment',
    reasons: ['Cycle count correction', 'Audit finding', 'System error'],
  },
}

function MovementForm({ mode }: { mode: Mode }) {
  const cfg = copy[mode]
  const [productId, setProductId] = useState(products[0].id)
  const [warehouse, setWarehouse] = useState(warehouses[0].name)
  const [toWarehouse, setToWarehouse] = useState(warehouses[1].name)
  const [qty, setQty] = useState<number | ''>('')
  const [direction, setDirection] = useState<'+' | '-'>('+')
  const [reason, setReason] = useState(cfg.reasons[0])
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')

  const product = products.find((p) => p.id === productId)!
  const current =
    warehouse === warehouses[0].name
      ? product.stock
      : Math.round(product.stock * 0.3)
  const delta =
    qty === ''
      ? 0
      : mode === 'in'
        ? qty
        : mode === 'out' || mode === 'transfer'
          ? -qty
          : direction === '+'
            ? qty
            : -qty
  const after = current + delta

  const history = useMemo(
    () =>
      stockMovements
        .filter((m) => m.type === cfg.type)
        .slice(0, 8) as unknown as Row[],
    [cfg.type]
  )

  const review = () => {
    if (qty === '' || qty <= 0)
      return setError('Enter a quantity greater than 0')
    if (after < 0) return setError(`Only ${current} available in ${warehouse}`)
    if (mode === 'transfer' && warehouse === toWarehouse)
      return setError('Source and destination must be different')
    if (mode === 'adjustment' && !note.trim())
      return setError('A note is required for adjustments')
    setError('')
    setConfirm(true)
  }

  return (
    <div className='grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start'>
      <section className='bg-card space-y-5 rounded-2xl border p-5 sm:p-6'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div className='space-y-1.5 sm:col-span-2'>
            <Label htmlFor='mv-product'>
              Product <span className='text-destructive'>*</span>
            </Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger id='mv-product' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} · {p.sku}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-1.5'>
            <Label htmlFor='mv-wh'>
              {mode === 'transfer' ? 'From warehouse' : 'Warehouse'}
            </Label>
            <Select value={warehouse} onValueChange={setWarehouse}>
              <SelectTrigger id='mv-wh' className='w-full'>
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
          {mode === 'transfer' ? (
            <div className='space-y-1.5'>
              <Label htmlFor='mv-to'>To warehouse</Label>
              <Select value={toWarehouse} onValueChange={setToWarehouse}>
                <SelectTrigger id='mv-to' className='w-full'>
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
          ) : (
            <div className='space-y-1.5'>
              <Label htmlFor='mv-reason'>Reason</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger id='mv-reason' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cfg.reasons.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {mode === 'adjustment' && (
            <div className='space-y-1.5'>
              <Label>Direction</Label>
              <div className='bg-muted inline-flex w-full rounded-lg p-1'>
                {(['+', '-'] as const).map((d) => (
                  <button
                    key={d}
                    type='button'
                    aria-pressed={direction === d}
                    onClick={() => setDirection(d)}
                    className={cn(
                      'flex-1 rounded-md py-1.5 text-sm',
                      direction === d
                        ? 'bg-card font-medium shadow-sm'
                        : 'text-muted-foreground'
                    )}
                  >
                    {d === '+' ? 'Increase' : 'Decrease'}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className='space-y-1.5'>
            <Label htmlFor='mv-qty'>
              Quantity <span className='text-destructive'>*</span>
            </Label>
            <Input
              id='mv-qty'
              type='number'
              min={1}
              value={qty}
              onChange={(e) =>
                setQty(e.target.value === '' ? '' : Number(e.target.value))
              }
              aria-invalid={!!error}
            />
          </div>
          <div className='space-y-1.5'>
            <Label htmlFor='mv-ref'>Reference</Label>
            <Input
              id='mv-ref'
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder={mode === 'in' ? 'PO-0341' : 'Optional'}
            />
          </div>
          <div className='space-y-1.5 sm:col-span-2'>
            <Label htmlFor='mv-note'>
              Note{' '}
              {mode === 'adjustment' && (
                <span className='text-destructive'>*</span>
              )}
            </Label>
            <Textarea
              id='mv-note'
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>
        {error && (
          <p role='alert' className='text-destructive text-sm'>
            {error}
          </p>
        )}
        <div className='flex justify-end'>
          <Button onClick={review}>{cfg.verb}</Button>
        </div>
      </section>

      <aside className='bg-card space-y-4 rounded-2xl border p-5 lg:sticky lg:top-24'>
        <h2 className='font-semibold'>Movement preview</h2>
        <div className='flex items-center justify-between gap-2 text-center'>
          <div className='bg-muted flex-1 rounded-xl p-3'>
            <p className='text-muted-foreground text-xs'>Before</p>
            <p className='text-2xl font-semibold tabular-nums'>{current}</p>
          </div>
          <IconArrowRight className='text-muted-foreground size-4 shrink-0' />
          <div
            className={cn(
              'flex-1 rounded-xl p-3',
              after < 0 ? 'bg-destructive/10' : 'bg-primary/10'
            )}
          >
            <p className='text-muted-foreground text-xs'>After</p>
            <p className='text-2xl font-semibold tabular-nums'>{after}</p>
          </div>
        </div>
        <dl className='space-y-2 text-sm'>
          <div className='flex justify-between'>
            <dt className='text-muted-foreground'>Change</dt>
            <dd
              className={cn(
                'font-medium tabular-nums',
                delta < 0 ? 'text-destructive' : 'text-success'
              )}
            >
              {delta > 0 ? '+' : ''}
              {delta}
            </dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-muted-foreground'>Reserved</dt>
            <dd className='tabular-nums'>{product.reserved}</dd>
          </div>
          <div className='flex justify-between'>
            <dt className='text-muted-foreground'>Minimum</dt>
            <dd className='tabular-nums'>{product.minStock}</dd>
          </div>
        </dl>
        {after <= product.minStock && after >= 0 && qty !== '' && (
          <p className='bg-warning/12 text-warning rounded-lg px-3 py-2 text-xs'>
            Result is at or below minimum stock — a low-stock alert will be
            raised.
          </p>
        )}
        <p className='text-muted-foreground text-xs'>
          Every change is saved as a movement with user, time and reference.
          Stock is never edited directly.
        </p>
      </aside>

      <div className='lg:col-span-2'>
        <MiniTable
          spec={{
            title: `Recent ${cfg.type.toLowerCase()} movements`,
            href: '/inventory/history',
            rows: history,
            columns: [
              c('id', 'Movement', 'mono'),
              c('product', 'Product', 'strong'),
              c('warehouse', 'Warehouse', 'text', { hideOnMobile: true }),
              c('qty', 'Qty', 'signed', { align: 'right' }),
              c('reference', 'Reference', 'mono', { hideOnMobile: true }),
              c('user', 'By', 'text', { hideOnMobile: true }),
              c('date', 'Date', 'datetime'),
            ],
          }}
        />
      </div>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Confirm ${cfg.type.toLowerCase()}`}
        desc={
          <div className='space-y-2'>
            <p>
              <strong>{product.name}</strong> ·{' '}
              {mode === 'transfer'
                ? `${warehouse} → ${toWarehouse}`
                : warehouse}
            </p>
            <p>
              Quantity {current} → <strong>{after}</strong> (
              {delta > 0 ? '+' : ''}
              {delta}). This movement will be recorded in Stock History.
            </p>
          </div>
        }
        confirmText={
          <>
            <IconCheck /> Confirm
          </>
        }
        handleConfirm={() => {
          setConfirm(false)
          setQty('')
          setNote('')
          toast.success(`${cfg.type} recorded`, {
            description: `${product.name}: ${current} → ${after}`,
          })
        }}
      />
    </div>
  )
}

export const StockIn = () => <MovementForm mode='in' />
export const StockOut = () => <MovementForm mode='out' />
export const StockTransfer = () => <MovementForm mode='transfer' />
export const StockAdjustment = () => <MovementForm mode='adjustment' />
