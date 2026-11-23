import type { PageSpec } from '../types'
import { analytics } from './analytics'
import { catalog } from './catalog'
import { cms } from './cms'
import { customerSection } from './customers'
import { inventory } from './inventory'
import { marketing } from './marketing'
import { orderSection } from './orders'
import { payments } from './payments'
import { promotions } from './promotions'
import { purchases } from './purchases'
import { reports } from './reports'
import { returnSection } from './returns'
import { shipping } from './shipping'
import { staff } from './staff'
import { system } from './system'

/** section slug → page slug → page spec. Keys match `nav.ts`. */
export const registry: Record<string, Record<string, PageSpec>> = {
  analytics,
  catalog,
  inventory,
  orders: orderSection,
  purchases,
  shipping,
  customers: customerSection,
  payments,
  returns: returnSection,
  promotions,
  marketing,
  cms,
  reports,
  staff,
  system,
}
