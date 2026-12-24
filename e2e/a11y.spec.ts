import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const route of ['', 'letters', 'letters/romans', 'teaching', 'teaching/justification', 'how-we-know', 'distortions', 'search']) {
  test(`has no serious or critical accessibility violations at /${route}`, async ({ page }) => {
    await page.goto(`./#/${route}`)
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    const failures = violations
      .filter(({ impact }) => impact === 'serious' || impact === 'critical')
      .map(({ id, impact, nodes }) => ({
        id,
        impact,
        nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      }))
    expect(failures).toEqual([])
  })
}

test('skips to the main content and operates the source drawer by keyboard', async ({ page }) => {
  await page.goto('./#/how-we-know')
  const main = page.getByRole('main')
  const drawer = page.getByRole('dialog', { name: 'Authenticity sources' })
  await expect(drawer).toBeHidden()

  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(main).toBeFocused()
  await expect(page).toHaveURL('./#/how-we-know')

  await main.getByRole('button', { name: /Sources & notes/ }).press('Enter')
  await page.keyboard.press('Tab')
  const trigger = main.getByRole('button', { name: /Open source drawer/ })
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(drawer.getByRole('button', { name: 'Close drawer' })).toBeFocused()

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])

  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()
})

test.describe('mobile keyboard controls', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('uses the named menu toggle, search field and filters', async ({ page }) => {
    await page.goto('./')
    const toggle = page.getByRole('button', { name: 'Toggle menu' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.press('Space')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    const nav = page.getByRole('banner').getByRole('navigation', { name: 'Reading path' })
    await nav.getByRole('link', { name: 'Search' }).press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const search = page.getByRole('textbox', { name: 'Search', exact: true })
    await expect(search).toBeFocused()
    await page.keyboard.type('Romans')
    await expect(search).toHaveValue('Romans')

    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Filters', exact: true })).toBeFocused()
    await page.keyboard.press('Enter')

    await page.keyboard.press('Tab')
    const filter = page.getByRole('checkbox', { name: 'Letter / Corpus entry', exact: true })
    await expect(filter).toBeFocused()
    await page.keyboard.press('Space')
    await expect(filter).not.toBeChecked()
  })
})
