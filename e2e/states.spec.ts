import { expect, test } from '@playwright/test'

test('shows loading until the reading starts', async ({ page }) => {
  let finishLoading!: () => void
  const pending = new Promise<void>((resolve) => { finishLoading = resolve })
  await page.route('**/assets/*.js', async (route) => {
    await pending
    await route.continue()
  })
  await page.goto('./', { waitUntil: 'commit' })
  try {
    await expect(page.getByRole('status').getByText('Loading the reading…')).toBeVisible()
  } finally {
    finishLoading()
  }
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toContainText('Take the evidence')
  await expect(page.getByText('Loading the reading…')).toBeHidden()
})

test('shows offline status without blocking reading, then clears it online', async ({ page, context }) => {
  await page.goto('./')
  const offline = page.getByRole('status').getByText(/You’re offline/)
  await expect(offline).toBeHidden()
  await context.setOffline(true)
  await expect(offline).toBeVisible()
  const main = page.getByRole('main')
  await main.getByRole('link', { name: /Begin/ }).first().click()
  await expect(main.getByRole('heading', { level: 1 })).toContainText('Seven undisputed')
  await context.setOffline(false)
  await expect(offline).toBeHidden()
})

test('shows a reload action when a route cannot render', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => {
    window.scrollTo = () => { throw new Error('Simulated rendering failure') }
  })
  await page.getByRole('main').getByRole('link', { name: /Begin/ }).first().click()
  await expect(page.getByRole('heading', { name: 'This page couldn’t open.' })).toBeVisible()
  await page.getByRole('button', { name: 'Reload page' }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toContainText('Seven undisputed')
})
