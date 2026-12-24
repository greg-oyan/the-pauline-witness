import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const mobile = viewport.width < 1024
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' })

    test('uses the system theme and persists, resets and dismisses reading preferences', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.goto('./#/letters/romans')
      const root = page.locator('html')
      const trigger = page.getByRole('button', { name: 'Reading preferences' })
      const panel = page.getByRole('region', { name: 'Reading preferences' })
      await expect(root).toHaveAttribute('data-theme', 'dark')
      await expect(root).toHaveCSS('color-scheme', 'dark')
      await expect(root).toHaveCSS('font-size', '16px')
      await expect(trigger).toHaveCSS('min-width', '44px')
      await expect(trigger).toHaveCSS('min-height', '44px')

      await trigger.press('Enter')
      await expect(panel.getByLabel('Theme')).toBeFocused()
      await panel.getByLabel('Theme').selectOption('sepia')
      await panel.getByLabel('Font size').selectOption('lg')
      await panel.getByLabel('Line width').selectOption('narrow')
      await expect(root).toHaveAttribute('data-theme', 'sepia')
      await expect(root).toHaveCSS('color-scheme', 'light')
      await expect(root).toHaveCSS('font-size', '18px')
      await expect(root).toHaveCSS('--measure', '58ch')
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
      await expect(trigger).toBeFocused()

      await page.reload()
      await expect(root).toHaveAttribute('data-theme', 'sepia')
      await expect(root).toHaveAttribute('data-font-size', 'lg')
      await expect(root).toHaveAttribute('data-measure', 'narrow')
      await trigger.click()
      await page.getByRole('heading', { name: 'Romans', exact: true }).click({ position: { x: 4, y: 4 } })
      await expect(panel).toBeHidden()
      await trigger.click()
      await panel.getByLabel('Font size').selectOption('sm')
      await panel.getByLabel('Line width').selectOption('wide')
      await expect(root).toHaveCSS('font-size', '15px')
      await expect(root).toHaveCSS('--measure', '78ch')
      await panel.getByRole('button', { name: 'Reset' }).click()
      await expect(root).toHaveAttribute('data-theme', 'dark')
      await expect(root).toHaveAttribute('data-font-size', 'md')
      await expect(root).toHaveCSS('--measure', '68ch')
      await page.emulateMedia({ colorScheme: 'light' })
      await expect(root).toHaveAttribute('data-theme', 'light')
    })

    test('falls back when stored preferences are malformed', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('pw-reading-prefs', '{broken'))
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto('./')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const root = page.locator('html')
      await expect(root).toHaveAttribute('data-theme', 'light')
      await expect(root).toHaveAttribute('data-font-size', 'md')
      await expect(root).toHaveAttribute('data-measure', 'standard')
      await page.getByRole('button', { name: 'Reading preferences' }).click()
      await page.getByLabel('Theme', { exact: true }).selectOption('dark')
      await expect(root).toHaveAttribute('data-theme', 'dark')
    })

    test('jumps from the sticky TOC, tracks scroll, and leaves HashRouter intact', async ({ page }) => {
      await page.goto('./#/letters/romans')
      const toc = page.getByRole('navigation', { name: 'On this page' })
      const evidence = toc.getByRole('link', { name: 'Evidence cards' })
      const toggle = toc.getByRole('button', { name: 'On this page' })
      const bar = page.locator('.reading-progress span')
      await expect(bar).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)')
      await expect(toc).toHaveCSS('position', 'sticky')
      if (mobile) {
        await expect(evidence).toBeHidden()
        await toggle.press('Enter')
        await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      }
      await evidence.press('Enter')
      await expect(page).toHaveURL(/#\/letters\/romans$/)
      await expect(page.locator('#evidence-cards')).toBeFocused()
      await expect(page.locator('#evidence-cards').getByRole('heading', { name: 'Evidence cards' })).toBeInViewport()
      if (mobile) {
        await expect(toggle).toHaveAttribute('aria-expanded', 'false')
        await toggle.click()
      }
      await expect(evidence).toHaveAttribute('aria-current', 'location')
      await expect(bar).not.toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)')

      await page.evaluate(() => window.scrollTo(0, 0))
      await expect(toc.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location')
      await expect(bar).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)')

      for (const [route, label] of [
        ['teaching/justification', 'Read in'], ['how-we-know', 'The axes of diagnosis'], ['distortions', 'Closing word'],
      ]) {
        await page.goto(`./#/${route}`)
        if (mobile) await toggle.click()
        await expect(toc.getByRole('link', { name: label })).toBeVisible()
        await expect(bar).toBeAttached()
      }
      await page.goto('./')
      await expect(toc).toHaveCount(0)
      await expect(bar).toHaveCount(0)
    })

    test('opens the correct TOC section in another tab', async ({ page, context }) => {
      await page.goto('./#/letters/romans?preview=drafts')
      const toc = page.getByRole('navigation', { name: 'On this page' })
      if (mobile) await toc.getByRole('button', { name: 'On this page' }).click()
      const href = await toc.getByRole('link', { name: 'Evidence cards' }).getAttribute('href')
      expect(href).toBe('#/letters/romans?preview=drafts#evidence-cards')
      const tab = await context.newPage()
      await tab.goto(new URL(href!, page.url()).href)
      await expect(tab.locator('#evidence-cards')).toBeFocused()
    })

    test('prints collapsed reading content and citations without navigation or dark ink colors', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.goto('./#/teaching/justification')
      const card = page.locator('.evidence-card').first()
      const detail = card.getByText(/Paul also assumes ethical seriousness/)
      const citation = card.getByText('The New Perspective on Paul in Review', { exact: true })
      await expect(detail).toBeHidden()
      await expect(citation).toBeHidden()
      await page.emulateMedia({ media: 'print' })
      await expect(page.getByRole('banner')).toBeHidden()
      await expect(page.getByRole('contentinfo')).toBeHidden()
      await expect(page.locator('.reading-progress')).toBeHidden()
      await expect(page.getByRole('navigation', { name: 'On this page' })).toBeHidden()
      await expect(card).toHaveCSS('break-inside', 'avoid')
      await expect(detail).toBeVisible()
      await expect(detail).toHaveCSS('color', 'rgb(17, 17, 17)')
      await expect(citation).toBeVisible()
      await expect(card.getByRole('button', { name: 'Read passage (English + Greek)' })).toBeHidden()
    })

    for (const theme of ['light', 'sepia', 'dark']) {
      test(`has no serious or critical axe issues in the ${theme} reading theme`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem('pw-reading-prefs', JSON.stringify({ theme: value })), theme)
        await page.goto('./#/how-we-know')
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await page.getByRole('button', { name: 'Reading preferences' }).click()
        await expect(page.getByRole('region', { name: 'Reading preferences' })).toBeVisible()
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
      })
    }
  })
}
