import { useState } from 'react'
import {
  IconArrowDown,
  IconArrowUp,
  IconDeviceFloppy,
  IconEye,
  IconGripVertical,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type Section = {
  id: string
  name: string
  description: string
  enabled: boolean
  items: number
  title: string
}

const initial: Section[] = [
  {
    id: 'hero',
    name: 'Hero Slider',
    description: '3 slides · autoplay 6s',
    enabled: true,
    items: 3,
    title: '',
  },
  {
    id: 'cats',
    name: 'Featured Categories',
    description: 'Grid of 6 categories',
    enabled: true,
    items: 6,
    title: 'Shop by category',
  },
  {
    id: 'flash',
    name: 'Flash Sale',
    description: 'Countdown + product carousel',
    enabled: true,
    items: 12,
    title: 'Black Friday deals',
  },
  {
    id: 'featured',
    name: 'Featured Products',
    description: 'Hand-picked products',
    enabled: true,
    items: 8,
    title: 'Editor’s picks',
  },
  {
    id: 'promo',
    name: 'Promotional Banners',
    description: '2-up banner row',
    enabled: true,
    items: 2,
    title: '',
  },
  {
    id: 'best',
    name: 'Best Sellers',
    description: 'Auto: top sellers last 30 days',
    enabled: true,
    items: 8,
    title: 'Best sellers',
  },
  {
    id: 'new',
    name: 'New Arrivals',
    description: 'Auto: newest products',
    enabled: true,
    items: 8,
    title: 'Just landed',
  },
  {
    id: 'blog',
    name: 'From the Blog',
    description: 'Latest 3 posts',
    enabled: false,
    items: 3,
    title: 'Stories',
  },
  {
    id: 'news',
    name: 'Newsletter Signup',
    description: 'Email capture block',
    enabled: true,
    items: 1,
    title: 'Get 10% off your first order',
  },
]

/** Reorder, toggle and rename homepage sections without touching code. */
export function HomepageManager() {
  const [sections, setSections] = useState(initial)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)

  const update = (next: Section[]) => {
    setSections(next)
    setDirty(true)
  }
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= sections.length) return
    const copy = [...sections]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    update(copy)
  }

  return (
    <div className='grid gap-5 lg:grid-cols-[1fr_300px] lg:items-start'>
      <ol className='space-y-2.5'>
        {sections.map((s, i) => (
          <li
            key={s.id}
            draggable
            onDragStart={() => setDragId(s.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (!dragId || dragId === s.id) return
              const copy = [...sections]
              const from = copy.findIndex((x) => x.id === dragId)
              const [item] = copy.splice(from, 1)
              copy.splice(i, 0, item)
              update(copy)
              setDragId(null)
            }}
            className={cn(
              'bg-card flex flex-wrap items-center gap-3 rounded-2xl border p-3 sm:p-4',
              !s.enabled && 'opacity-60',
              dragId === s.id && 'ring-primary ring-2'
            )}
          >
            <IconGripVertical
              className='text-muted-foreground size-5 shrink-0 cursor-grab'
              aria-hidden
            />
            <span className='bg-muted flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums'>
              {i + 1}
            </span>
            <div className='min-w-[160px] flex-1'>
              <p className='font-medium'>{s.name}</p>
              <p className='text-muted-foreground text-xs'>{s.description}</p>
            </div>
            {s.title !== '' && (
              <Input
                aria-label={`${s.name} heading`}
                value={s.title}
                onChange={(e) =>
                  update(
                    sections.map((x) =>
                      x.id === s.id ? { ...x, title: e.target.value } : x
                    )
                  )
                }
                className='h-8 w-full sm:w-52'
              />
            )}
            <div className='ml-auto flex items-center gap-1'>
              <Button
                variant='ghost'
                size='icon'
                className='size-8'
                aria-label={`Move ${s.name} up`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <IconArrowUp className='size-4' />
              </Button>
              <Button
                variant='ghost'
                size='icon'
                className='size-8'
                aria-label={`Move ${s.name} down`}
                disabled={i === sections.length - 1}
                onClick={() => move(i, 1)}
              >
                <IconArrowDown className='size-4' />
              </Button>
              <Switch
                aria-label={`Show ${s.name}`}
                checked={s.enabled}
                onCheckedChange={(v) =>
                  update(
                    sections.map((x) =>
                      x.id === s.id ? { ...x, enabled: v } : x
                    )
                  )
                }
              />
            </div>
          </li>
        ))}
      </ol>
      <aside className='bg-card space-y-4 rounded-2xl border p-5 lg:sticky lg:top-24'>
        <h2 className='font-semibold'>Publish</h2>
        <p className='text-muted-foreground text-sm'>
          {sections.filter((s) => s.enabled).length} of {sections.length}{' '}
          sections visible. Drag or use the arrows to reorder.
        </p>
        <div className='space-y-1.5'>
          <Label htmlFor='hp-sched'>Schedule (optional)</Label>
          <Input id='hp-sched' type='datetime-local' />
        </div>
        <div className='grid grid-cols-2 gap-2'>
          <Button
            variant='outline'
            onClick={() => toast.info('Preview opened in a new tab')}
          >
            <IconEye /> Preview
          </Button>
          <Button
            disabled={!dirty}
            onClick={() => {
              setDirty(false)
              toast.success('Homepage published')
            }}
          >
            <IconDeviceFloppy /> Publish
          </Button>
        </div>
      </aside>
    </div>
  )
}
