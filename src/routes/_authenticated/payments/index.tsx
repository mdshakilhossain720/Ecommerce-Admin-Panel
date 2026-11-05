import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/payments/')({
  component: () => (
    <PlaceholderPage
      title='Payments'
      description='Transactions, payouts and payment methods.'
    />
  ),
})
