import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { FieldSpec } from '../types'
import {
  FieldGrid,
  defaultValues,
  validate,
  type FormValues,
} from './form-fields'

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entity: string
  fields: FieldSpec[]
  /** Row being edited; omit for create. */
  initial?: Record<string, unknown>
  onSubmit: (values: FormValues) => void
}

/** Reusable create / edit form generated from a field spec. */
export function FormDialog({
  open,
  onOpenChange,
  entity,
  fields,
  initial,
  onSubmit,
}: FormDialogProps) {
  const [values, setValues] = useState<FormValues>(() =>
    defaultValues(fields, initial)
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setValues(defaultValues(fields, initial))
      setErrors({})
    }
  }, [open, fields, initial])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(fields, values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90svh] overflow-y-auto sm:max-w-2xl'>
        <form onSubmit={submit} noValidate className='space-y-6'>
          <DialogHeader>
            <DialogTitle>
              {initial ? `Edit ${entity}` : `Add ${entity}`}
            </DialogTitle>
            <DialogDescription>
              Fields marked with <span className='text-destructive'>*</span> are
              required.
            </DialogDescription>
          </DialogHeader>
          <FieldGrid
            fields={fields}
            values={values}
            errors={errors}
            onChange={(name, v) => setValues((s) => ({ ...s, [name]: v }))}
          />
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type='submit'>
              {initial ? 'Save changes' : `Create ${entity.toLowerCase()}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
