import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/reports/')({
  component: () => (
    <PlaceholderPage
      title='Reports'
      description='Sales, product and customer analytics.'
    />
  ),
})
