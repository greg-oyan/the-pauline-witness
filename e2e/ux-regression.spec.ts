import { expect, test, type Page } from '@playwright/test'

async function openReadingPath(page: Page, mobile: boolean) {
  const header = page.getByRole('banner')
  if (mobile) await header.getByRole('button', { name: 'Toggle menu' }).click()
  return header.getByRole('navigation', { name: 'Reading path' })
}

for (const { width, height, mobile } of [
  { width: 1440, height: 900, mobile: false },
  { width: 390, height: 844, mobile: true },
]) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })

    test('follows Begin through Romans and Teaching to Justification', async ({ page }) => {
      await page.goto('./')
      const main = page.getByRole('main')
      const heading = main.getByRole('heading', { level: 1 })
      await expect(heading).toContainText('Take the evidence')

      await main.getByRole('link', { name: /^Begin/ }).first().click()
      await expect(page).toHaveURL(/#\/letters$/)
      await expect(heading).toContainText('Seven undisputed')
      await main.getByRole('link').filter({
        has: page.getByRole('heading', { name: 'Romans', exact: true }),
      }).click()
      await expect(page).toHaveURL(/#\/letters\/romans$/)
      await expect(heading).toHaveText('Romans')

      const path = await openReadingPath(page, mobile)
      await path.getByRole('link', { name: /What Paul taught/ }).click()
      await expect(page).toHaveURL(/#\/teaching$/)
      await expect(heading).toContainText('Three arguments')
      await main.getByRole('link').filter({
        has: page.getByRole('heading', { name: 'Justification', exact: true }),
      }).click()
      await expect(page).toHaveURL(/#\/teaching\/justification$/)
      await expect(heading).toHaveText('Justification')
    })

    test('reads an evidence-card passage and closes the source drawer with Escape', async ({ page }) => {
      await page.goto('./#/teaching/justification')
      const main = page.getByRole('main')
      const card = main.getByRole('article').filter({
        has: page.getByRole('heading', { name: 'Gentiles are justified apart from works of the law', exact: true }),
      }).last()
      await expect(card.getByText('Galatians 2:15–21', { exact: true })).toBeVisible()
      await expect(card.getByText('Romans 3:21–31', { exact: true })).toBeVisible()

      const reader = card.getByRole('button', { name: 'Read passage (English + Greek)' })
      await expect(reader).toHaveAttribute('aria-expanded', 'false')
      await reader.click()
      const selection = card.getByRole('combobox', { name: 'Passage' })
      await expect(selection).toHaveValue('Galatians 2:15–21')
      const comparison = card.getByRole('region', { name: 'Verse comparison for Galatians 2:15–21' })
      await expect(comparison.getByRole('listitem')).toHaveCount(7)
      await expect(comparison.getByText(/being Jews by nature and not Gentile sinners/)).toBeVisible()
      await expect(comparison.locator('[lang="grc"]').first()).toBeVisible()
      await selection.selectOption('Romans 3:21–31')
      await expect(card.getByRole('region', { name: 'Verse comparison for Romans 3:21–31' })).toBeVisible()

      const trigger = main.getByRole('button', { name: /Open source drawer/ })
      const drawer = page.getByRole('dialog', { name: 'Justification — sources' })
      await expect(drawer).toBeHidden()
      await trigger.click()
      await expect(drawer.getByRole('heading', { level: 3 }).first()).toBeVisible()
      await expect(drawer.getByRole('button', { name: 'Close drawer' })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
      await expect(trigger).toBeFocused()
    })

    test('searches, shows no matches, and restores results when cleared', async ({ page }) => {
      await page.goto('./')
      if (mobile) {
        const path = await openReadingPath(page, mobile)
        await path.getByRole('link', { name: 'Search', exact: true }).click()
      } else {
        await page.getByRole('contentinfo').getByRole('link', { name: 'Search letters, teaching, evidence cards' }).click()
      }
      await expect(page).toHaveURL(/#\/search$/)

      const main = page.getByRole('main')
      const query = main.getByRole('textbox', { name: 'Search', exact: true })
      const count = main.getByRole('status')
      const result = main.getByRole('link').filter({
        has: page.getByRole('heading', { name: 'Letter to the Romans', exact: true }),
      })
      await expect(result).toBeVisible()
      const initialCount = (await count.textContent())?.trim() ?? ''

      await query.pressSequentially('Romans')
      await expect(query).toHaveValue('Romans')
      await expect(result).toHaveAttribute('href', '#/letters/romans')
      await expect(count).toHaveText(/^[1-9]\d* results?$/)
      await expect(count).not.toHaveText(initialCount)

      await query.fill('no-matching-entry')
      await expect(count).toHaveText('0 results')
      await expect(main.getByText('No results for those filters.')).toBeVisible()
      await expect(result).toBeHidden()

      await query.clear()
      await expect(query).toHaveValue('')
      await expect(count).toHaveText(initialCount)
      await expect(result).toBeVisible()
    })
  })
}
