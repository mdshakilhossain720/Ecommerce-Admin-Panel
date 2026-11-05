import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/orders/')({
  component: () => (
    <PlaceholderPage
      title='Orders'
      description='Manage, fulfil and refund customer orders.'
    />
  ),
})
