import { expect, test, type Locator } from '@playwright/test'

async function expectTouchTarget(control: Locator) {
  await expect(control).toBeVisible()
  const bounds = await control.boundingBox()
  expect(bounds?.width).toBeGreaterThanOrEqual(44)
  expect(bounds?.height).toBeGreaterThanOrEqual(44)
}

test('shows the whole primary Home action above the fold on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  const begin = page.getByRole('main').getByRole('link', { name: /^Begin/ }).first()
  await expect(begin).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('complementary', { name: 'Attribution' })).toContainText('Built by Greg Oyan')
})

test('keeps audited controls at least 44 by 44 CSS pixels', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#/letters/romans')
  const header = page.getByRole('banner')
  await expectTouchTarget(header.getByRole('button', { name: 'Toggle menu' }))
  await expectTouchTarget(header.getByRole('button', { name: 'Search', exact: true }))
  await expectTouchTarget(header.getByRole('button', { name: 'Reading preferences' }))
  await expectTouchTarget(page.getByRole('button', { name: /Open source drawer/ }))

  await page.goto('./#/data')
  const downloads = page.getByRole('button', { name: /^Download/ })
  await expect(downloads.first()).toBeVisible()
  for (const download of await downloads.all()) await expectTouchTarget(download)

  await page.setViewportSize({ width: 1440, height: 900 })
  for (const control of await header.getByRole('link').all()) await expectTouchTarget(control)
  await expectTouchTarget(header.getByRole('button', { name: 'Search', exact: true }))
  await expectTouchTarget(header.getByRole('button', { name: 'Reading preferences' }))
})
