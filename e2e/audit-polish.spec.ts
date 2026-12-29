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
  await expect(header.getByRole('button')).toHaveCount(1)
  await expectTouchTarget(page.getByRole('contentinfo').getByRole('button', { name: 'Reading preferences' }))
  await expectTouchTarget(page.getByRole('button', { name: /Open source drawer/ }))

  await page.goto('./#/data')
  const downloads = page.getByRole('button', { name: /^Download/ })
  await expect(downloads.first()).toBeVisible()
  for (const download of await downloads.all()) await expectTouchTarget(download)

  await page.setViewportSize({ width: 1440, height: 900 })
  for (const control of await header.getByRole('link').all()) await expectTouchTarget(control)
  await expectTouchTarget(header.getByRole('button', { name: 'Search', exact: true }))
  await expect(header.getByRole('link', { name: 'Search', exact: true })).toHaveCount(0)
  await expect(header.getByRole('button')).toHaveCount(1)
  await expectTouchTarget(page.getByRole('contentinfo').getByRole('button', { name: 'Reading preferences' }))
})

test('shows the search shortcut tooltip at 768px and puts shortcut help in the footer', async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 844 })
  await page.goto('./')
  const search = page.getByRole('banner').getByRole('button', { name: 'Search', exact: true })
  await expect(search).toBeHidden()
  await page.setViewportSize({ width: 768, height: 844 })
  await expect(search).toHaveAttribute('title', 'Search (Ctrl/Cmd+K)')
  const menu = page.getByRole('button', { name: 'Toggle menu' })
  await menu.click()
  await expect(page.getByRole('banner').getByRole('link', { name: 'Search', exact: true })).toHaveCount(0)
  await menu.click()
  const help = page.getByRole('contentinfo').getByRole('button', { name: 'Keyboard shortcuts' })
  await help.click()
  const sheet = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Close' }).click()
  await expect(help).toBeFocused()
})

test.describe('wide touch device', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: true, isMobile: true })

  test('keeps search usable without showing keyboard hints', async ({ page }) => {
    await page.goto('./')
    const header = page.getByRole('banner')
    const search = header.getByRole('button', { name: 'Search', exact: true })
    await expect(search).toHaveAttribute('title', 'Search')
    await expect(header.locator('kbd')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Keyboard shortcuts' })).toHaveCount(0)
    await search.tap()
    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await expect(palette).toBeVisible()
    await expect(palette.locator('kbd')).toHaveCount(0)
  })
})
