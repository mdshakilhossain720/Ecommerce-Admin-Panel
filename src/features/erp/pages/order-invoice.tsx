import { IconDownload, IconPrinter } from '@tabler/icons-react'
import { toast } from 'sonner'
import { date, money } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/status-badge'
import { useOrder } from './order-details'

/** A4-friendly invoice. "Download PDF" uses the browser's print-to-PDF. */
export function OrderInvoice() {
  const o = useOrder()
  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap justify-end gap-2' data-print-hide>
        <Button
          variant='outline'
          onClick={() => {
            toast.info('Choose “Save as PDF” as the printer')
            window.print()
          }}
        >
          <IconDownload /> Download PDF
        </Button>
        <Button onClick={() => window.print()}>
          <IconPrinter /> Print invoice
        </Button>
      </div>
      <article className='bg-card mx-auto max-w-3xl rounded-2xl border p-6 sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0'>
        <header className='flex flex-wrap items-start justify-between gap-6 border-b pb-6'>
          <div>
            <div className='flex items-center gap-2'>
              <span className='bg-primary flex size-8 items-center justify-center rounded-lg'>
                <span className='border-primary-foreground size-3.5 rounded-full border-[3px]' />
              </span>
              <span className='text-xl font-semibold'>Storely</span>
            </div>
            <p className='text-muted-foreground mt-2 text-sm'>
              House 42, Road 11, Banani
              <br />
              Dhaka 1213, Bangladesh
              <br />
              BIN: 004512398-0101
            </p>
          </div>
          <div className='text-right'>
            <p className='text-2xl font-semibold tracking-tight'>INVOICE</p>
            <p className='text-muted-foreground text-sm'>
              INV-{o.id.replace('ORD-', '')}
            </p>
            <div className='mt-2'>
              <StatusBadge status={o.paymentStatus} />
            </div>
          </div>
        </header>
        <section className='grid gap-6 py-6 text-sm sm:grid-cols-3'>
          <div>
            <p className='text-muted-foreground mb-1 text-xs uppercase'>
              Bill to
            </p>
            <p className='font-medium'>{o.customer}</p>
            <p className='text-muted-foreground'>
              {o.email}
              <br />
              {o.phone}
            </p>
          </div>
          <div>
            <p className='text-muted-foreground mb-1 text-xs uppercase'>
              Ship to
            </p>
            <p className='text-muted-foreground'>
              House 12, Road 5, Block C<br />
              {o.city}, Bangladesh
            </p>
          </div>
          <div className='sm:text-right'>
            <p className='text-muted-foreground mb-1 text-xs uppercase'>
              Details
            </p>
            <p>
              Order: <span className='font-medium'>{o.id}</span>
            </p>
            <p>Date: {date(o.date)}</p>
            <p>Payment: {o.method}</p>
          </div>
        </section>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[480px] text-sm'>
            <thead>
              <tr className='border-y text-left'>
                <th className='py-2 font-medium'>Item</th>
                <th className='py-2 text-right font-medium'>Qty</th>
                <th className='py-2 text-right font-medium'>Unit price</th>
                <th className='py-2 text-right font-medium'>Amount</th>
              </tr>
            </thead>
            <tbody>
              {o.lines.map((l) => (
                <tr key={l.productId} className='border-b'>
                  <td className='py-2.5'>
                    <p className='font-medium'>{l.name}</p>
                    <p className='text-muted-foreground text-xs'>
                      {l.variant} · {l.sku}
                    </p>
                  </td>
                  <td className='py-2.5 text-right tabular-nums'>{l.qty}</td>
                  <td className='py-2.5 text-right tabular-nums'>
                    {money(l.price)}
                  </td>
                  <td className='py-2.5 text-right tabular-nums'>
                    {money(l.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <dl className='mt-4 ml-auto w-full max-w-xs space-y-1.5 text-sm'>
          {[
            ['Subtotal', o.subtotal],
            ['Discount', -o.discount],
            ['Shipping', o.shipping],
            ['VAT (5%)', o.tax],
          ].map(([k, v]) => (
            <div key={k as string} className='flex justify-between'>
              <dt className='text-muted-foreground'>{k}</dt>
              <dd className='tabular-nums'>{money(v as number)}</dd>
            </div>
          ))}
          <div className='flex justify-between border-t pt-2 text-base font-semibold'>
            <dt>Total</dt>
            <dd className='tabular-nums'>{money(o.total)}</dd>
          </div>
        </dl>
        <footer className='text-muted-foreground mt-10 border-t pt-4 text-center text-xs'>
          Thank you for shopping with Storely · support@storely.io · +880
          1700-000000
        </footer>
      </article>
    </div>
  )
}
