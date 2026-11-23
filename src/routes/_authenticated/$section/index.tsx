import { createFileRoute } from '@tanstack/react-router'
import { SectionIndex } from '@/features/erp'

export const Route = createFileRoute('/_authenticated/$section/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { section } = Route.useParams()
  return <SectionIndex section={section} />
}
