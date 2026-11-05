import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/coupons/')({
  component: () => (
    <PlaceholderPage
      title='Coupons'
      description='Create discount codes and promotions.'
    />
  ),
})
