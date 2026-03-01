import { test, expect } from '@playwright/test'

test.describe('RBAC (unauthenticated)', () => {
  test('settings/team redirects to login', async ({ page }) => {
    await page.goto('/settings/team')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('settings/billing redirects to login', async ({ page }) => {
    await page.goto('/settings/billing')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('analytics redirects to login', async ({ page }) => {
    await page.goto('/analytics')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('knowledge-base redirects to login', async ({ page }) => {
    await page.goto('/knowledge-base')
    await expect(page).toHaveURL(/.*login.*/)
  })
})
