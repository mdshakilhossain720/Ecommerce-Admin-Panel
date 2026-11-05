import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '@/features/placeholder'

export const Route = createFileRoute('/_authenticated/categories/')({
  component: () => (
    <PlaceholderPage
      title='Categories'
      description='Group products into collections and categories.'
    />
  ),
})
