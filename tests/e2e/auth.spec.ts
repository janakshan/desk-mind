import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('text=DeskMind')).toBeVisible()
    await expect(page.locator('text=Get Started')).toBeVisible()
  })

  test('login page loads', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('text=Welcome back')).toBeVisible()
    await expect(page.locator('text=Continue with Google')).toBeVisible()
  })

  test('dashboard redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('tickets page redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/tickets')
    await expect(page).toHaveURL(/.*login.*/)
  })

  test('magic link form accepts email', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[type="email"]', 'test@example.com')
    await expect(page.locator('input[type="email"]')).toHaveValue('test@example.com')
  })
})
