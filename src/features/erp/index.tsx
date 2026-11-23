import { Navigate } from '@tanstack/react-router'
import {
  DashboardPage,
  NotFoundModule,
  SettingsPage,
  TablePage,
} from './components/generic-pages'
import { PageShell } from './components/page-shell'
import { findPage, sections } from './nav'
import { registry } from './registry'

/** Renders any admin module page from the registry. */
export function ModulePage({
  section,
  page,
}: {
  section: string
  page: string
}) {
  const found = findPage(section, page)
  const spec = registry[section]?.[page]
  if (!found || !spec) return <NotFoundModule />

  const crumbs = [
    {
      label: found.section.title,
      href: `/${section}/${found.section.pages[0].slug}`,
    },
    { label: found.page.title },
  ]
  // `key` resets local table/form state when navigating between pages.
  const key = `${section}/${page}`

  switch (spec.kind) {
    case 'table':
      return <TablePage key={key} spec={spec} crumbs={crumbs} />
    case 'dashboard':
      return <DashboardPage key={key} spec={spec} crumbs={crumbs} />
    case 'settings':
      return <SettingsPage key={key} spec={spec} crumbs={crumbs} />
    case 'custom': {
      const Body = spec.component
      return (
        <PageShell
          key={key}
          title={spec.title}
          description={spec.description}
          crumbs={crumbs}
        >
          <Body />
        </PageShell>
      )
    }
  }
}

/** /catalog → /catalog/products (first page of the section). */
export function SectionIndex({ section }: { section: string }) {
  const s = sections.find((x) => x.slug === section)
  if (!s) return <NotFoundModule />
  const first = s.pages.find((p) => !p.href) ?? s.pages[0]
  return (
    <Navigate to={(first.href ?? `/${s.slug}/${first.slug}`) as '/'} replace />
  )
}
