import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { earnings } from '../data/dashboard-data'
import { SectionCard } from './section-card'

type Range = keyof typeof earnings

export function EarningsReport() {
  const [range, setRange] = useState<Range>('month')
  const rows = earnings[range]
  const total = rows.reduce((s, r) => s + r.earning, 0)

  return (
    <SectionCard
      title='Earnings Report'
      contentClassName='px-2 sm:px-3'
      action={
        <Select value={range} onValueChange={(v) => setRange(v as Range)}>
          <SelectTrigger
            className='h-9 w-[110px] rounded-lg'
            aria-label='Range'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align='end'>
            <SelectItem value='week'>Week</SelectItem>
            <SelectItem value='month'>Month</SelectItem>
          </SelectContent>
        </Select>
      }
    >
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            <TableHead>Date</TableHead>
            <TableHead className='text-right'>Items</TableHead>
            <TableHead className='text-right'>Tax</TableHead>
            <TableHead className='text-right'>Earning</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.date}>
              <TableCell className='font-medium'>{r.date}</TableCell>
              <TableCell className='text-right tabular-nums'>
                {r.items}
              </TableCell>
              <TableCell className='text-destructive text-right tabular-nums'>
                ${r.tax}
              </TableCell>
              <TableCell className='text-right font-medium tabular-nums'>
                ${r.earning.toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter className='bg-transparent'>
          <TableRow className='hover:bg-transparent'>
            <TableCell colSpan={3} className='text-muted-foreground'>
              Total
            </TableCell>
            <TableCell className='text-right font-semibold tabular-nums'>
              ${total.toLocaleString()}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </SectionCard>
  )
}
