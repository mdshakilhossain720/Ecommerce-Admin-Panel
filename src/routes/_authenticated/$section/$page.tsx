import { createFileRoute } from '@tanstack/react-router'
import { ModulePage } from '@/features/erp'

export const Route = createFileRoute('/_authenticated/$section/$page')({
  component: RouteComponent,
})

function RouteComponent() {
  const { section, page } = Route.useParams()
  return <ModulePage section={section} page={page} />
}
