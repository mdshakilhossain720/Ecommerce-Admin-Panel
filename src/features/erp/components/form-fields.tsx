import { IconUpload } from '@tabler/icons-react'
import { cn } from '@/lib/utils'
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
import type { FieldSpec } from '../types'

export type FormValues = Record<string, string | number | boolean>

export function defaultValues(
  fields: FieldSpec[],
  from?: Record<string, unknown>
) {
  return Object.fromEntries(
    fields.map((f) => {
      const v = from?.[f.name]
      if (v !== undefined && v !== null && typeof v !== 'object')
        return [f.name, v as string | number | boolean]
      if (f.defaultValue !== undefined) return [f.name, f.defaultValue]
      if (f.type === 'switch') return [f.name, false]
      if (f.type === 'select') return [f.name, f.options?.[0] ?? '']
      return [f.name, '']
    })
  ) as FormValues
}

/** Required-field validation shared by every generated form. */
export function validate(fields: FieldSpec[], values: FormValues) {
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const v = values[f.name]
    if (f.required && (v === '' || v === undefined)) {
      errors[f.name] = `${f.label} is required`
    } else if (f.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(String(v))) {
      errors[f.name] = 'Enter a valid email address'
    } else if (
      (f.type === 'number' || f.type === 'money') &&
      v !== '' &&
      Number(v) < 0
    ) {
      errors[f.name] = `${f.label} cannot be negative`
    }
  }
  return errors
}

interface FieldControlProps {
  field: FieldSpec
  value: string | number | boolean
  error?: string
  onChange: (value: string | number | boolean) => void
}

export function FieldControl({
  field,
  value,
  error,
  onChange,
}: FieldControlProps) {
  const id = `f-${field.name}`
  const describedBy = error
    ? `${id}-err`
    : field.help
      ? `${id}-help`
      : undefined

  if (field.type === 'switch') {
    return (
      <div
        className={cn(
          'flex items-center justify-between gap-4 rounded-xl border p-3',
          field.full && 'sm:col-span-2'
        )}
      >
        <div className='space-y-0.5'>
          <Label htmlFor={id}>{field.label}</Label>
          {field.help && (
            <p id={`${id}-help`} className='text-muted-foreground text-xs'>
              {field.help}
            </p>
          )}
        </div>
        <Switch
          id={id}
          checked={Boolean(value)}
          onCheckedChange={onChange}
          aria-describedby={describedBy}
        />
      </div>
    )
  }

  let control: React.ReactNode
  if (field.type === 'select') {
    control = (
      <Select value={String(value)} onValueChange={onChange}>
        <SelectTrigger id={id} className='w-full' aria-invalid={!!error}>
          <SelectValue placeholder={field.placeholder ?? 'Select'} />
        </SelectTrigger>
        <SelectContent>
          {field.options?.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  } else if (field.type === 'textarea') {
    control = (
      <Textarea
        id={id}
        rows={3}
        value={String(value)}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={describedBy}
      />
    )
  } else if (field.type === 'file') {
    control = (
      <label
        htmlFor={id}
        className='hover:bg-muted/50 flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed p-4 text-center text-sm'
      >
        <IconUpload className='text-muted-foreground size-5' aria-hidden />
        <span className='font-medium'>
          {value ? String(value) : 'Click to upload'}
        </span>
        <span className='text-muted-foreground text-xs'>
          {field.placeholder ?? 'PNG, JPG or SVG up to 2MB'}
        </span>
        <input
          id={id}
          type='file'
          className='sr-only'
          onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')}
        />
      </label>
    )
  } else {
    control = (
      <div className='relative'>
        {field.type === 'money' && (
          <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm'>
            ৳
          </span>
        )}
        <Input
          id={id}
          type={
            field.type === 'money'
              ? 'number'
              : field.type && field.type !== 'text'
                ? field.type
                : 'text'
          }
          value={String(value)}
          placeholder={field.placeholder}
          className={cn(
            field.type === 'money' && 'pl-7',
            field.type === 'color' && 'h-9 p-1'
          )}
          onChange={(e) =>
            onChange(
              field.type === 'number' || field.type === 'money'
                ? e.target.value === ''
                  ? ''
                  : Number(e.target.value)
                : e.target.value
            )
          }
          aria-invalid={!!error}
          aria-describedby={describedBy}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'space-y-1.5',
        (field.full || field.type === 'textarea') && 'sm:col-span-2'
      )}
    >
      <Label htmlFor={id}>
        {field.label}
        {field.required && <span className='text-destructive'> *</span>}
      </Label>
      {control}
      {error ? (
        <p id={`${id}-err`} role='alert' className='text-destructive text-xs'>
          {error}
        </p>
      ) : (
        field.help && (
          <p id={`${id}-help`} className='text-muted-foreground text-xs'>
            {field.help}
          </p>
        )
      )}
    </div>
  )
}

export function FieldGrid({
  fields,
  values,
  errors,
  onChange,
}: {
  fields: FieldSpec[]
  values: FormValues
  errors: Record<string, string>
  onChange: (name: string, value: string | number | boolean) => void
}) {
  return (
    <div className='grid gap-4 sm:grid-cols-2'>
      {fields.map((f) => (
        <FieldControl
          key={f.name}
          field={f}
          value={values[f.name] ?? ''}
          error={errors[f.name]}
          onChange={(v) => onChange(f.name, v)}
        />
      ))}
    </div>
  )
}
