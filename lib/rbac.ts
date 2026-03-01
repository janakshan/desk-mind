import { Role } from '@prisma/client'

export const PERMISSIONS = {
  'tickets:create': [Role.SUPER_ADMIN, Role.ADMIN, Role.AGENT],
  'tickets:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.AGENT, Role.VIEWER],
  'tickets:update': [Role.SUPER_ADMIN, Role.ADMIN, Role.AGENT],
  'tickets:delete': [Role.SUPER_ADMIN, Role.ADMIN],
  'tickets:assign': [Role.SUPER_ADMIN, Role.ADMIN],
  'knowledge:create': [Role.SUPER_ADMIN, Role.ADMIN],
  'knowledge:read': [Role.SUPER_ADMIN, Role.ADMIN, Role.AGENT, Role.VIEWER],
  'knowledge:update': [Role.SUPER_ADMIN, Role.ADMIN],
  'knowledge:delete': [Role.SUPER_ADMIN, Role.ADMIN],
  'analytics:read': [Role.SUPER_ADMIN, Role.ADMIN],
  'settings:team': [Role.SUPER_ADMIN, Role.ADMIN],
  'settings:billing': [Role.SUPER_ADMIN, Role.ADMIN],
} as const

export type Permission = keyof typeof PERMISSIONS

export function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(role)
}

export function requirePermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Insufficient permissions: ${permission}`)
  }
}

export function isAdmin(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN
}

export function isSuperAdmin(role: Role): boolean {
  return role === Role.SUPER_ADMIN
}
