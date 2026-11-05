import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/products/')({
  component: () => (
    <PlaceholderPage
      title='Products'
      description='Create, edit and organise your product catalog.'
    />
  ),
})
