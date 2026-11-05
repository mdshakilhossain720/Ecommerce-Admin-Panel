import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/customers/')({
  component: () => (
    <PlaceholderPage
      title='Customers'
      description='View customer profiles and purchase history.'
    />
  ),
})
