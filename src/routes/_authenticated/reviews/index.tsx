import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/reviews/')({
  component: () => (
    <PlaceholderPage
      title='Reviews'
      description='Moderate and reply to customer reviews.'
    />
  ),
})
