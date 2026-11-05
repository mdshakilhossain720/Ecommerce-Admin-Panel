import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/shipping/')({
  component: () => (
    <PlaceholderPage
      title='Shipping'
      description='Shipping zones, rates and carriers.'
    />
  ),
})
