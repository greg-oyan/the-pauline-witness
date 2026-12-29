import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const paletteName = 'Command palette'
const shortcutsName = 'Keyboard shortcuts'
const cardTitle = 'Gentiles are justified apart from works of the law'
const cardRoute = /#\/letters\/romans#card-ev-justification-by-faith$/
const cardId = '#card-ev-justification-by-faith'

for (const { width, height, mobile } of [
  { width: 1440, height: 900, mobile: false },
  { width: 390, height: 844, mobile: true },
]) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })

    test('opens with Ctrl/Cmd+K, searches, navigates by keyboard, and restores focus on Escape', async ({ page }) => {
      await page.goto('./')
      const trigger = page.getByRole('button', { name: mobile ? 'Toggle menu' : 'Search', exact: true })
      const palette = page.getByRole('dialog', { name: paletteName })
      const query = palette.getByRole('combobox')
      await expect(trigger).toBeVisible()

      await page.keyboard.press('Control+k')
      await expect(query).toBeFocused()
      await page.keyboard.type('letter')
      await expect(palette.getByRole('option', { selected: true })).toContainText('Letters')
      const firstOption = await query.getAttribute('aria-activedescendant')
      await page.keyboard.press('ArrowDown')
      await expect(query).not.toHaveAttribute('aria-activedescendant', firstOption!)
      await page.keyboard.press('ArrowUp')
      await expect(palette.getByRole('option', { selected: true })).toContainText('Letters')
      await page.keyboard.press('Enter')
      await expect(palette).toBeHidden()
      await expect(page).toHaveURL(/#\/letters$/)

      await page.keyboard.press('Meta+k')
      await expect(query).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(palette).toBeHidden()
      await expect(trigger).toBeFocused()
    })

    test('opens both dialogs with keyboard and passes axe in the open states', async ({ page }) => {
      await page.goto('./#/search')
      const trigger = page.getByRole('button', { name: mobile ? 'Toggle menu' : 'Search', exact: true })
      const search = page.getByRole('textbox', { name: 'Search', exact: true })
      const sheet = page.getByRole('dialog', { name: shortcutsName })

      await search.press('?')
      await expect(sheet).toBeHidden()
      await trigger.press('?')
      if (mobile) {
        await expect(sheet).toBeHidden()
      } else {
        await expect(sheet.getByRole('button', { name: 'Close' })).toBeFocused()
        await expect(sheet.getByText('Ctrl/Cmd + K', { exact: true })).toBeVisible()
        const sheetScan = await new AxeBuilder({ page }).analyze()
        expect(sheetScan.violations.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([])
        await page.keyboard.press('Escape')
        await expect(sheet).toBeHidden()
        await expect(trigger).toBeFocused()
      }
      await page.keyboard.press('/')
      await expect(search).toBeFocused()

      if (mobile) await page.keyboard.press('Control+k')
      else await trigger.press('Enter')
      const palette = page.getByRole('dialog', { name: paletteName })
      await expect(palette.getByRole('combobox')).toBeFocused()
      const paletteScan = await new AxeBuilder({ page }).analyze()
      expect(paletteScan.violations.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([])
      await page.keyboard.type('keyboard shortcuts')
      await page.keyboard.press('Enter')
      if (mobile) {
        await expect(sheet).toBeHidden()
        await expect(palette.getByText('No matches', { exact: true })).toBeVisible()
      } else {
        await expect(sheet).toBeVisible()
      }
      await page.mouse.click(1, 1)
      await expect(sheet).toBeHidden()
      await expect(palette).toBeHidden()
      await expect(trigger).toBeFocused()
    })

    test('clears the palette empty state and applies reading actions', async ({ page }) => {
      await page.goto('./')
      await page.keyboard.press('/')
      const palette = page.getByRole('dialog', { name: paletteName })
      const query = palette.getByRole('combobox')
      await expect(query).toBeFocused()
      await query.fill('the faith of jesus christ')
      await expect(palette.getByRole('option', { name: /^The Faith of Jesus Christ/ })).toHaveCount(0)
      await query.fill('philemon')
      await expect(palette.getByRole('status')).toHaveText('0 results')
      await expect(palette.getByText('No matches', { exact: true })).toBeVisible()
      await palette.getByRole('button', { name: 'Clear query' }).click()
      await expect(query).toBeFocused()
      await expect(query).toHaveValue('')

      await query.fill('sepia')
      await query.press('Enter')
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'sepia')
      await page.keyboard.press('Control+k')
      await query.fill('reading preferences')
      await query.press('Enter')
      await expect(page.getByLabel('Theme', { exact: true })).toBeFocused()
      await expect(page.getByLabel('Theme', { exact: true })).toHaveValue('sepia')
    })

    test('opens a verified work and a specific evidence card at their destinations', async ({ page }) => {
      await page.goto('./')
      const trigger = page.getByRole('button', { name: 'Search', exact: true })
      if (mobile) await page.keyboard.press('Control+k')
      else await trigger.click()
      const query = page.getByRole('dialog', { name: paletteName }).getByRole('combobox')
      await query.fill('james dunn')
      await query.press('Enter')
      await expect(page).toHaveURL(/#\/data#bib-dunn-new-perspective$/)
      const work = page.locator('#bib-dunn-new-perspective')
      await expect(work).toBeFocused()
      await expect(work).toBeInViewport()

      await page.keyboard.press('Control+k')
      await query.fill('gentiles justified apart')
      await query.press('Enter')
      await expect(page).toHaveURL(cardRoute)
      const card = page.locator(cardId)
      await expect(card).toBeFocused()
      await expect(card.getByRole('heading', { name: cardTitle })).toBeInViewport()
      await page.reload()
      await expect(card).toBeFocused()
    })

    test('collapses mobile filters, resets empty search, and opens the matching evidence card', async ({ page }) => {
      await page.goto('./#/search')
      const main = page.getByRole('main')
      const query = main.getByRole('textbox', { name: 'Search' })
      const kind = main.getByRole('checkbox', { name: 'Evidence card' })
      if (mobile) {
        const filters = main.getByRole('button', { name: 'Filters', exact: true })
        await expect(filters).toHaveAttribute('aria-expanded', 'false')
        await expect(kind).toBeHidden()
        await filters.press('Enter')
      }
      await kind.uncheck()
      await query.fill('no-matching-entry')
      await main.getByRole('button', { name: 'Clear search and reset filters' }).press('Enter')
      await expect(query).toBeFocused()
      await expect(kind).toBeChecked()

      await query.fill(cardTitle)
      await main.getByRole('link').filter({ has: page.getByRole('heading', { name: cardTitle, level: 2 }) }).press('Enter')
      await expect(page).toHaveURL(cardRoute)
      await expect(page.locator(cardId)).toBeFocused()
    })
  })
}
