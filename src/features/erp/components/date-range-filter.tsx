import { useState } from 'react'
import { IconCalendar } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

const presets = [
  'Today',
  'This Week',
  'This Month',
  'This Year',
  'Custom',
] as const
export type RangePreset = (typeof presets)[number]

/** Segmented Today / Week / Month / Year control with a custom-range popover. */
export function DateRangeFilter({
  value,
  onChange,
}: {
  value: RangePreset
  onChange: (v: RangePreset) => void
}) {
  const [from, setFrom] = useState('2026-11-01')
  const [to, setTo] = useState('2026-11-23')
  const [open, setOpen] = useState(false)

  return (
    <div
      role='radiogroup'
      aria-label='Date range'
      className='bg-muted inline-flex max-w-full items-center overflow-x-auto rounded-lg p-1'
    >
      {presets.slice(0, 4).map((p) => (
        <button
          key={p}
          role='radio'
          aria-checked={value === p}
          onClick={() => onChange(p)}
          className={
            value === p
              ? 'bg-card text-foreground rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shadow-sm'
              : 'text-muted-foreground hover:text-foreground rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap'
          }
        >
          {p}
        </button>
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            role='radio'
            aria-checked={value === 'Custom'}
            className={
              value === 'Custom'
                ? 'bg-card text-foreground flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shadow-sm'
                : 'text-muted-foreground hover:text-foreground flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap'
            }
          >
            <IconCalendar className='size-3.5' />
            {value === 'Custom' ? `${from} → ${to}` : 'Custom'}
          </button>
        </PopoverTrigger>
        <PopoverContent align='end' className='w-72 space-y-3'>
          <p className='text-sm font-medium'>Custom range</p>
          <div className='grid grid-cols-2 gap-2'>
            <div className='space-y-1'>
              <Label htmlFor='range-from' className='text-xs'>
                From
              </Label>
              <Input
                id='range-from'
                type='date'
                value={from}
                max={to}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className='space-y-1'>
              <Label htmlFor='range-to' className='text-xs'>
                To
              </Label>
              <Input
                id='range-to'
                type='date'
                value={to}
                min={from}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </div>
          <Button
            size='sm'
            className='w-full'
            onClick={() => {
              onChange('Custom')
              setOpen(false)
              toast.success(`Showing ${from} to ${to}`)
            }}
          >
            Apply range
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
