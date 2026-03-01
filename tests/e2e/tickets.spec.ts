import { test, expect } from '@playwright/test'

test.describe('Tickets (unauthenticated)', () => {
  test('tickets list redirects to login', async ({ page }) => {
    await page.goto('/tickets')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('new ticket page redirects to login', async ({ page }) => {
    await page.goto('/tickets/new')
    await expect(page).toHaveURL(/.*login.*/)
  })
})
