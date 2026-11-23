import { useMemo, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import {
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconPhotoPlus,
  IconPlus,
  IconTrash,
  IconX,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { brands, categoryTree, products } from '../data/mock'

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function Card({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'bg-card space-y-4 rounded-2xl border p-5 sm:p-6',
        className
      )}
    >
      <div>
        <h2 className='font-semibold'>{title}</h2>
        {description && (
          <p className='text-muted-foreground text-sm'>{description}</p>
        )}
      </div>
      {children}
    </section>
  )
}

function Field({
  id,
  label,
  required,
  error,
  help,
  children,
  className,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  help?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className='text-destructive'> *</span>}
      </Label>
      {children}
      {error ? (
        <p role='alert' className='text-destructive text-xs'>
          {error}
        </p>
      ) : (
        help && <p className='text-muted-foreground text-xs'>{help}</p>
      )}
    </div>
  )
}

type Img = { id: string; url: string; name: string }
type Variant = {
  key: string
  sku: string
  price: number | ''
  stock: number | ''
}

const sizeOptions = ['S', 'M', 'L', 'XL']
const colorOptions = ['Black', 'White', 'Navy', 'Beige']

export function ProductForm() {
  const search = useSearch({ strict: false }) as { id?: string }
  const existing = products.find((p) => p.id === search.id)

  const [form, setForm] = useState({
    name: existing?.name ?? '',
    slug: existing?.slug ?? '',
    sku: existing?.sku ?? '',
    barcode: existing?.barcode ?? '',
    short: '',
    description: '',
    video: '',
    category: existing?.category ?? '',
    subcategory: existing?.subcategory ?? '',
    brand: existing?.brand ?? '',
    tags: existing?.tags ?? ([] as string[]),
    price: (existing?.price ?? '') as number | '',
    salePrice: (existing?.salePrice ?? '') as number | '',
    cost: (existing?.cost ?? '') as number | '',
    tax: 'Standard 5%',
    stock: (existing?.stock ?? '') as number | '',
    minStock: (existing?.minStock ?? 10) as number | '',
    weight: '',
    status: existing?.status ?? 'Draft',
    featured: existing?.featured ?? false,
    metaTitle: '',
    metaDescription: '',
  })
  const [slugTouched, setSlugTouched] = useState(!!existing)
  const [images, setImages] = useState<Img[]>([])
  const [dragId, setDragId] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [useVariants, setUseVariants] = useState(false)
  const [sizes, setSizes] = useState<string[]>(['M', 'L'])
  const [colors, setColors] = useState<string[]>(['Black'])
  const [variantEdits, setVariantEdits] = useState<
    Record<string, Partial<Variant>>
  >({})
  const [related, setRelated] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'name' && !slugTouched) next.slug = slugify(String(value))
      if (key === 'category') next.subcategory = ''
      return next
    })

  const variants: Variant[] = useMemo(
    () =>
      sizes.flatMap((s) =>
        colors.map((c) => {
          const key = `${s} / ${c}`
          return {
            key,
            sku: `${form.sku || 'SKU'}-${s}-${c.slice(0, 3).toUpperCase()}`,
            price: form.salePrice || form.price,
            stock: 0 as number | '',
            ...variantEdits[key],
          }
        })
      ),
    [sizes, colors, form.sku, form.price, form.salePrice, variantEdits]
  )

  const price = Number(form.salePrice || form.price) || 0
  const margin =
    price && form.cost
      ? Math.round(((price - Number(form.cost)) / price) * 100)
      : null

  const addImages = (files: FileList | null) => {
    if (!files) return
    const next = [...files].slice(0, 8 - images.length).map((f) => ({
      id: `${f.name}-${f.lastModified}-${Math.random()}`,
      url: URL.createObjectURL(f),
      name: f.name,
    }))
    setImages((all) => [...all, ...next])
  }

  const move = (id: string, dir: -1 | 1) =>
    setImages((all) => {
      const i = all.findIndex((x) => x.id === id)
      const j = i + dir
      if (j < 0 || j >= all.length) return all
      const copy = [...all]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return
    setImages((all) => {
      const from = all.findIndex((x) => x.id === dragId)
      const to = all.findIndex((x) => x.id === targetId)
      const copy = [...all]
      const [item] = copy.splice(from, 1)
      copy.splice(to, 0, item)
      return copy
    })
    setDragId(null)
  }

  const submit = (status: 'Draft' | 'Active') => {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Product name is required'
    if (!form.sku.trim()) errs.sku = 'SKU is required'
    if (!form.category) errs.category = 'Choose a category'
    if (form.price === '' || Number(form.price) <= 0)
      errs.price = 'Enter a regular price'
    if (form.salePrice !== '' && Number(form.salePrice) >= Number(form.price))
      errs.salePrice = 'Sale price must be lower than the regular price'
    if (form.cost !== '' && Number(form.cost) > price)
      errs.cost = 'Cost is higher than the selling price'
    if (status === 'Active' && images.length === 0 && !existing)
      errs.images = 'Add at least one image before publishing'
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast.error('Please fix the highlighted fields')
      return
    }
    toast.success(
      status === 'Draft'
        ? `“${form.name}” saved as draft`
        : `“${form.name}” ${existing ? 'updated' : 'published'}`,
      form.stock !== '' && !existing
        ? {
            description: `Opening stock of ${form.stock} recorded as a Stock In movement.`,
          }
        : undefined
    )
  }

  const subs = form.category
    ? (categoryTree[form.category as keyof typeof categoryTree] ?? [])
    : []

  return (
    <div className='grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start'>
      <div className='min-w-0 space-y-5'>
        <Card title='General information'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field
              id='p-name'
              label='Product name'
              required
              error={errors.name}
              className='sm:col-span-2'
            >
              <Input
                id='p-name'
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder='e.g. Wireless Earbuds Pro'
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field
              id='p-slug'
              label='Slug'
              help={`storely.io/product/${form.slug || 'your-product'}`}
            >
              <Input
                id='p-slug'
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', slugify(e.target.value))
                }}
              />
            </Field>
            <Field id='p-sku' label='SKU' required error={errors.sku}>
              <Input
                id='p-sku'
                value={form.sku}
                onChange={(e) => set('sku', e.target.value.toUpperCase())}
                placeholder='ELE-00042'
                aria-invalid={!!errors.sku}
              />
            </Field>
            <Field id='p-barcode' label='Barcode (EAN / UPC)'>
              <Input
                id='p-barcode'
                value={form.barcode}
                inputMode='numeric'
                onChange={(e) => set('barcode', e.target.value)}
              />
            </Field>
            <Field id='p-weight' label='Shipping weight (kg)'>
              <Input
                id='p-weight'
                type='number'
                min={0}
                step='0.01'
                value={form.weight}
                onChange={(e) => set('weight', e.target.value)}
              />
            </Field>
            <Field
              id='p-short'
              label='Short description'
              className='sm:col-span-2'
              help={`${form.short.length}/160 characters`}
            >
              <Textarea
                id='p-short'
                rows={2}
                maxLength={160}
                value={form.short}
                onChange={(e) => set('short', e.target.value)}
              />
            </Field>
            <Field
              id='p-desc'
              label='Full description'
              className='sm:col-span-2'
            >
              <Textarea
                id='p-desc'
                rows={6}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder='Materials, features, what is in the box…'
              />
            </Field>
          </div>
        </Card>

        <Card
          title='Media'
          description='Drag to reorder. The first image is the cover. Up to 8 images.'
        >
          <div className='grid grid-cols-3 gap-3 sm:grid-cols-4'>
            {images.map((img, i) => (
              <div
                key={img.id}
                draggable
                onDragStart={() => setDragId(img.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => dropOn(img.id)}
                className={cn(
                  'group bg-muted relative aspect-square overflow-hidden rounded-xl border',
                  dragId === img.id && 'opacity-50'
                )}
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className='size-full object-cover'
                />
                {i === 0 && (
                  <Badge className='absolute top-1.5 left-1.5 text-[10px]'>
                    Cover
                  </Badge>
                )}
                <div className='absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100'>
                  <Button
                    type='button'
                    size='icon'
                    variant='secondary'
                    className='size-7'
                    aria-label='Move left'
                    onClick={() => move(img.id, -1)}
                  >
                    <IconArrowLeft className='size-3.5' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='secondary'
                    className='size-7'
                    aria-label='Remove image'
                    onClick={() =>
                      setImages((a) => a.filter((x) => x.id !== img.id))
                    }
                  >
                    <IconTrash className='size-3.5' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='secondary'
                    className='size-7'
                    aria-label='Move right'
                    onClick={() => move(img.id, 1)}
                  >
                    <IconArrowRight className='size-3.5' />
                  </Button>
                </div>
              </div>
            ))}
            {images.length < 8 && (
              <label
                className={cn(
                  'hover:bg-muted/50 flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-center',
                  errors.images && 'border-destructive'
                )}
              >
                <IconPhotoPlus className='text-muted-foreground size-6' />
                <span className='text-xs font-medium'>Add images</span>
                <span className='text-muted-foreground text-[10px]'>
                  JPG, PNG, WebP
                </span>
                <input
                  type='file'
                  accept='image/*'
                  multiple
                  className='sr-only'
                  onChange={(e) => addImages(e.target.files)}
                />
              </label>
            )}
          </div>
          {errors.images && (
            <p role='alert' className='text-destructive text-xs'>
              {errors.images}
            </p>
          )}
          <Field
            id='p-video'
            label='Product video URL'
            help='YouTube or Vimeo link'
          >
            <Input
              id='p-video'
              type='url'
              value={form.video}
              onChange={(e) => set('video', e.target.value)}
              placeholder='https://youtube.com/watch?v=…'
            />
          </Field>
        </Card>

        <Card title='Pricing'>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {(['price', 'salePrice', 'cost'] as const).map((k) => (
              <Field
                key={k}
                id={`p-${k}`}
                label={
                  {
                    price: 'Regular price',
                    salePrice: 'Sale price',
                    cost: 'Purchase cost',
                  }[k]
                }
                required={k === 'price'}
                error={errors[k]}
              >
                <div className='relative'>
                  <span className='text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 text-sm'>
                    ৳
                  </span>
                  <Input
                    id={`p-${k}`}
                    type='number'
                    min={0}
                    className='pl-7'
                    value={form[k]}
                    onChange={(e) =>
                      set(
                        k,
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                    aria-invalid={!!errors[k]}
                  />
                </div>
              </Field>
            ))}
            <Field id='p-tax' label='Tax class'>
              <Select value={form.tax} onValueChange={(v) => set('tax', v)}>
                <SelectTrigger id='p-tax' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['Standard 5%', 'Reduced 2.5%', 'VAT 15%', 'Tax exempt'].map(
                    (t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className='bg-muted/60 grid grid-cols-3 gap-3 rounded-xl p-3 text-sm'>
            <div>
              <p className='text-muted-foreground text-xs'>Selling price</p>
              <p className='font-semibold tabular-nums'>
                {price ? money(price) : '—'}
              </p>
            </div>
            <div>
              <p className='text-muted-foreground text-xs'>Profit / unit</p>
              <p className='font-semibold tabular-nums'>
                {price && form.cost !== ''
                  ? money(price - Number(form.cost))
                  : '—'}
              </p>
            </div>
            <div>
              <p className='text-muted-foreground text-xs'>Margin</p>
              <p
                className={cn(
                  'font-semibold tabular-nums',
                  margin !== null && margin < 15 && 'text-destructive'
                )}
              >
                {margin !== null ? `${margin}%` : '—'}
              </p>
            </div>
          </div>
        </Card>

        <Card
          title='Inventory'
          description='Stock is changed only through recorded movements; this sets the opening quantity.'
        >
          <div className='grid gap-4 sm:grid-cols-3'>
            <Field
              id='p-stock'
              label={existing ? 'Current stock' : 'Opening stock'}
              help={
                existing
                  ? 'Use Stock Adjustment to change'
                  : 'Recorded as Stock In'
              }
            >
              <Input
                id='p-stock'
                type='number'
                min={0}
                value={form.stock}
                disabled={!!existing}
                onChange={(e) =>
                  set(
                    'stock',
                    e.target.value === '' ? '' : Number(e.target.value)
                  )
                }
              />
            </Field>
            <Field
              id='p-min'
              label='Minimum stock'
              help='Low-stock alert threshold'
            >
              <Input
                id='p-min'
                type='number'
                min={0}
                value={form.minStock}
                onChange={(e) =>
                  set(
                    'minStock',
                    e.target.value === '' ? '' : Number(e.target.value)
                  )
                }
              />
            </Field>
            <Field id='p-wh' label='Default warehouse'>
              <Select defaultValue='Dhaka Central'>
                <SelectTrigger id='p-wh' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['Dhaka Central', 'Chattogram Port', 'Sylhet Hub'].map(
                    (w) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </Card>

        <Card
          title='Variants'
          description='Generate size × colour combinations, each with its own SKU, price and stock.'
        >
          <div className='flex items-center justify-between rounded-xl border p-3'>
            <Label htmlFor='p-variants'>This product has variants</Label>
            <Switch
              id='p-variants'
              checked={useVariants}
              onCheckedChange={setUseVariants}
            />
          </div>
          {useVariants && (
            <>
              {[
                ['Size', sizeOptions, sizes, setSizes],
                ['Color', colorOptions, colors, setColors],
              ].map(([label, opts, sel, setSel]) => (
                <div key={label as string} className='space-y-2'>
                  <p className='text-sm font-medium'>{label as string}</p>
                  <div className='flex flex-wrap gap-2'>
                    {(opts as string[]).map((o) => {
                      const on = (sel as string[]).includes(o)
                      return (
                        <button
                          key={o}
                          type='button'
                          aria-pressed={on}
                          onClick={() =>
                            (setSel as (v: string[]) => void)(
                              on
                                ? (sel as string[]).filter((x) => x !== o)
                                : [...(sel as string[]), o]
                            )
                          }
                          className={cn(
                            'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                            on
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'hover:bg-muted'
                          )}
                        >
                          {o}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              <div className='overflow-x-auto rounded-xl border'>
                <table className='w-full min-w-[560px] text-sm'>
                  <thead className='bg-muted/50'>
                    <tr className='text-left'>
                      <th className='px-3 py-2 font-medium'>Variant</th>
                      <th className='px-3 py-2 font-medium'>SKU</th>
                      <th className='px-3 py-2 font-medium'>Price (৳)</th>
                      <th className='px-3 py-2 font-medium'>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((v) => (
                      <tr key={v.key} className='border-t'>
                        <td className='px-3 py-2 font-medium whitespace-nowrap'>
                          {v.key}
                        </td>
                        <td className='px-3 py-2'>
                          <Input
                            aria-label={`${v.key} SKU`}
                            className='h-8 font-mono text-xs'
                            value={v.sku}
                            onChange={(e) =>
                              setVariantEdits((s) => ({
                                ...s,
                                [v.key]: { ...s[v.key], sku: e.target.value },
                              }))
                            }
                          />
                        </td>
                        <td className='px-3 py-2'>
                          <Input
                            aria-label={`${v.key} price`}
                            type='number'
                            className='h-8 w-28'
                            value={v.price}
                            onChange={(e) =>
                              setVariantEdits((s) => ({
                                ...s,
                                [v.key]: {
                                  ...s[v.key],
                                  price:
                                    e.target.value === ''
                                      ? ''
                                      : Number(e.target.value),
                                },
                              }))
                            }
                          />
                        </td>
                        <td className='px-3 py-2'>
                          <Input
                            aria-label={`${v.key} stock`}
                            type='number'
                            className='h-8 w-24'
                            value={v.stock}
                            onChange={(e) =>
                              setVariantEdits((s) => ({
                                ...s,
                                [v.key]: {
                                  ...s[v.key],
                                  stock:
                                    e.target.value === ''
                                      ? ''
                                      : Number(e.target.value),
                                },
                              }))
                            }
                          />
                        </td>
                      </tr>
                    ))}
                    {variants.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className='text-muted-foreground px-3 py-6 text-center'
                        >
                          Select at least one size and colour.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>

        <Card title='Search engine listing'>
          <div className='bg-muted/40 rounded-xl border p-4'>
            <p className='text-primary truncate text-base'>
              {form.metaTitle || form.name || 'Product title'} | Storely
            </p>
            <p className='text-success truncate text-xs'>
              storely.io › product › {form.slug || 'your-product'}
            </p>
            <p className='text-muted-foreground mt-1 line-clamp-2 text-sm'>
              {form.metaDescription ||
                form.short ||
                'Add a meta description to control how this product appears in search results.'}
            </p>
          </div>
          <div className='grid gap-4'>
            <Field
              id='p-mt'
              label='Meta title'
              help={`${form.metaTitle.length}/60`}
            >
              <Input
                id='p-mt'
                maxLength={60}
                value={form.metaTitle}
                onChange={(e) => set('metaTitle', e.target.value)}
              />
            </Field>
            <Field
              id='p-md'
              label='Meta description'
              help={`${form.metaDescription.length}/160`}
            >
              <Textarea
                id='p-md'
                rows={2}
                maxLength={160}
                value={form.metaDescription}
                onChange={(e) => set('metaDescription', e.target.value)}
              />
            </Field>
          </div>
        </Card>
      </div>

      {/* Sidebar */}
      <div className='space-y-5 lg:sticky lg:top-24'>
        <Card title='Status'>
          <Select value={form.status} onValueChange={(v) => set('status', v)}>
            <SelectTrigger aria-label='Product status' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['Active', 'Draft', 'Archived'].map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className='flex items-center justify-between'>
            <Label htmlFor='p-feat'>Featured product</Label>
            <Switch
              id='p-feat'
              checked={form.featured}
              onCheckedChange={(v) => set('featured', v)}
            />
          </div>
          <div className='grid grid-cols-2 gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => submit('Draft')}
            >
              Save draft
            </Button>
            <Button type='button' onClick={() => submit('Active')}>
              <IconDeviceFloppy /> {existing ? 'Update' : 'Publish'}
            </Button>
          </div>
        </Card>

        <Card title='Organization'>
          <Field id='p-cat' label='Category' required error={errors.category}>
            <Select
              value={form.category}
              onValueChange={(v) => set('category', v)}
            >
              <SelectTrigger
                id='p-cat'
                className='w-full'
                aria-invalid={!!errors.category}
              >
                <SelectValue placeholder='Select category' />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(categoryTree).map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field id='p-sub' label='Subcategory'>
            <Select
              value={form.subcategory}
              onValueChange={(v) => set('subcategory', v)}
              disabled={!subs.length}
            >
              <SelectTrigger id='p-sub' className='w-full'>
                <SelectValue
                  placeholder={
                    subs.length
                      ? 'Select subcategory'
                      : 'Choose a category first'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {subs.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field id='p-brand' label='Brand'>
            <Select value={form.brand} onValueChange={(v) => set('brand', v)}>
              <SelectTrigger id='p-brand' className='w-full'>
                <SelectValue placeholder='Select brand' />
              </SelectTrigger>
              <SelectContent>
                {brands.map((b) => (
                  <SelectItem key={b.id} value={b.name}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field id='p-tags' label='Tags' help='Press Enter to add'>
            <Input
              id='p-tags'
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && tagInput.trim()) {
                  e.preventDefault()
                  if (!form.tags.includes(tagInput.trim()))
                    set('tags', [...form.tags, tagInput.trim()])
                  setTagInput('')
                }
              }}
            />
          </Field>
          {form.tags.length > 0 && (
            <div className='flex flex-wrap gap-1.5'>
              {form.tags.map((t) => (
                <Badge key={t} variant='secondary' className='gap-1'>
                  {t}
                  <button
                    type='button'
                    aria-label={`Remove tag ${t}`}
                    onClick={() =>
                      set(
                        'tags',
                        form.tags.filter((x) => x !== t)
                      )
                    }
                  >
                    <IconX className='size-3' />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <Card
          title='Related products'
          description='Shown as “You may also like”.'
        >
          <Select
            value=''
            onValueChange={(v) =>
              !related.includes(v) && setRelated([...related, v])
            }
          >
            <SelectTrigger aria-label='Add related product' className='w-full'>
              <SelectValue placeholder='Add a product…' />
            </SelectTrigger>
            <SelectContent>
              {products
                .filter(
                  (p) => !related.includes(p.name) && p.name !== form.name
                )
                .slice(0, 30)
                .map((p) => (
                  <SelectItem key={p.id} value={p.name}>
                    {p.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <ul className='space-y-1.5'>
            {related.map((r) => (
              <li
                key={r}
                className='flex items-center justify-between rounded-lg border px-3 py-1.5 text-sm'
              >
                <span className='truncate'>{r}</span>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-7'
                  aria-label={`Remove ${r}`}
                  onClick={() => setRelated(related.filter((x) => x !== r))}
                >
                  <IconX className='size-3.5' />
                </Button>
              </li>
            ))}
            {!related.length && (
              <li className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                <IconPlus className='size-3.5' /> No related products yet
              </li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  )
}
