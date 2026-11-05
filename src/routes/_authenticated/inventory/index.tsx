import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/inventory/')({
  component: () => (
    <PlaceholderPage
      title='Inventory'
      description='Track stock levels across warehouses.'
    />
  ),
})
