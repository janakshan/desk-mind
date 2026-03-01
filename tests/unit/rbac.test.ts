import { describe, it, expect } from 'vitest'
import { hasPermission, isAdmin, isSuperAdmin } from '@/lib/rbac'
import { Role } from '@prisma/client'

describe('hasPermission', () => {
  it('allows SUPER_ADMIN all permissions', () => {
    expect(hasPermission(Role.SUPER_ADMIN, 'tickets:create')).toBe(true)
    expect(hasPermission(Role.SUPER_ADMIN, 'tickets:delete')).toBe(true)
    expect(hasPermission(Role.SUPER_ADMIN, 'settings:billing')).toBe(true)
  })

  it('allows ADMIN to manage tickets', () => {
    expect(hasPermission(Role.ADMIN, 'tickets:create')).toBe(true)
    expect(hasPermission(Role.ADMIN, 'tickets:delete')).toBe(true)
  })

  it('allows AGENT to create and update tickets', () => {
    expect(hasPermission(Role.AGENT, 'tickets:create')).toBe(true)
    expect(hasPermission(Role.AGENT, 'tickets:update')).toBe(true)
  })

  it('denies AGENT ticket deletion', () => {
    expect(hasPermission(Role.AGENT, 'tickets:delete')).toBe(false)
  })

  it('denies VIEWER ticket creation', () => {
    expect(hasPermission(Role.VIEWER, 'tickets:create')).toBe(false)
  })

  it('allows VIEWER to read tickets', () => {
    expect(hasPermission(Role.VIEWER, 'tickets:read')).toBe(true)
  })

  it('denies VIEWER settings access', () => {
    expect(hasPermission(Role.VIEWER, 'settings:team')).toBe(false)
    expect(hasPermission(Role.VIEWER, 'settings:billing')).toBe(false)
  })
})

describe('isAdmin', () => {
  it('returns true for SUPER_ADMIN', () => {
    expect(isAdmin(Role.SUPER_ADMIN)).toBe(true)
  })

  it('returns true for ADMIN', () => {
    expect(isAdmin(Role.ADMIN)).toBe(true)
  })

  it('returns false for AGENT', () => {
    expect(isAdmin(Role.AGENT)).toBe(false)
  })

  it('returns false for VIEWER', () => {
    expect(isAdmin(Role.VIEWER)).toBe(false)
  })
})

describe('isSuperAdmin', () => {
  it('returns true only for SUPER_ADMIN', () => {
    expect(isSuperAdmin(Role.SUPER_ADMIN)).toBe(true)
    expect(isSuperAdmin(Role.ADMIN)).toBe(false)
  })
})
