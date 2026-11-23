import { IconShieldCheck, IconUserCheck, IconUsers } from '@tabler/icons-react'
import { num } from '@/lib/format'
import * as m from '../data/mock'
import { RolesPermissions } from '../pages/roles-permissions'
import { c, rows, type SectionRegistry } from './helpers'

const staffColumns = [
  c('name', 'Name', 'person'),
  c('role', 'Role', 'status'),
  c('phone', 'Phone', 'text', { hideOnMobile: true }),
  c('twoFactor', '2FA', 'bool'),
  c('lastLogin', 'Last login', 'datetime', { hideOnMobile: true }),
  c('status', 'Status', 'status'),
]

const staffForm = {
  entity: 'Staff member',
  fields: [
    { name: 'name', label: 'Full name', required: true },
    {
      name: 'email',
      label: 'Work email',
      type: 'email' as const,
      required: true,
    },
    { name: 'phone', label: 'Phone', type: 'tel' as const },
    {
      name: 'role',
      label: 'Role',
      type: 'select' as const,
      options: m.roles.map((r) => r.name),
      required: true,
    },
    {
      name: 'twoFactor',
      label: 'Require two-factor authentication',
      type: 'switch' as const,
      defaultValue: true,
      full: true,
    },
  ],
}

export const staff: SectionRegistry = {
  admins: {
    kind: 'table',
    title: 'Admin Users',
    description: 'Users with Super Admin or Admin access.',
    rows: rows(
      m.staff.filter((s) => ['Super Admin', 'Admin'].includes(s.role))
    ),
    columns: staffColumns,
    searchKeys: ['name', 'email'],
    form: staffForm,
  },
  members: {
    kind: 'table',
    title: 'Staff Management',
    description:
      'Invite staff and assign roles. Invites expire after 72 hours.',
    stats: [
      { title: 'Staff', value: num(m.staff.length), icon: IconUsers },
      {
        title: 'Active',
        value: num(m.staff.filter((s) => s.status === 'Active').length),
        icon: IconUserCheck,
        tone: 'success',
      },
      {
        title: '2FA enabled',
        value: `${Math.round((m.staff.filter((s) => s.twoFactor).length / m.staff.length) * 100)}%`,
        icon: IconShieldCheck,
      },
    ],
    rows: rows(m.staff),
    columns: staffColumns,
    searchKeys: ['name', 'email'],
    filters: [
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status' },
    ],
    form: staffForm,
    rowAction: {
      label: 'Send password reset',
      toast: 'Password reset email sent',
    },
  },
  roles: {
    kind: 'custom',
    title: 'Roles & Permissions',
    description:
      'Module-wise View / Create / Edit / Delete permissions for each role.',
    component: RolesPermissions,
  },
  activity: {
    kind: 'table',
    title: 'Activity Logs',
    description: 'Audit trail of admin actions. Logs are append-only.',
    rows: rows(m.activityLogs),
    columns: [
      c('user', 'User', 'person'),
      c('action', 'Action', 'strong'),
      c('module', 'Module', 'status'),
      c('target', 'Target'),
      c('ip', 'IP', 'mono', { hideOnMobile: true }),
      c('date', 'Time', 'datetime'),
    ],
    searchKeys: ['user', 'action', 'target'],
    filters: [
      { key: 'module', label: 'Module' },
      { key: 'user', label: 'User' },
    ],
  },
  logins: {
    kind: 'table',
    title: 'Login History',
    description: 'Successful and failed sign-ins.',
    rows: rows(m.loginHistory),
    columns: [
      c('user', 'User', 'person'),
      c('device', 'Device'),
      c('location', 'Location', 'text', { hideOnMobile: true }),
      c('ip', 'IP', 'mono', { hideOnMobile: true }),
      c('date', 'Time', 'datetime'),
      c('status', 'Result', 'status'),
    ],
    searchKeys: ['user', 'email', 'ip'],
    filters: [
      { key: 'status', label: 'Result' },
      { key: 'user', label: 'User' },
    ],
    tabsKey: 'status',
    rowAction: { label: 'Sign out this session', toast: 'Session revoked' },
  },
}
