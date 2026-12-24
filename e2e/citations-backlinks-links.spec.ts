import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const cardId = '#card-ev-justification-by-faith'
const chapter = 'Romans 3:21–31'
const heading = 'Gentiles are justified apart from works of the law'
const reader = 'Read passage (English + Greek)'

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([])
}

for (const { width, height, mobile } of [
  { width: 1440, height: 900, mobile: false },
  { width: 390, height: 844, mobile: true },
]) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' })

    test('shows pending Search citations only in explicit draft preview', async ({ page }) => {
      for (const [url, count] of [
        ['./#/search', 3],
        ['./#/search?preview=drafts', 4],
        ['./?preview=drafts#/search', 4],
      ] as const) {
        await page.goto(url)
        await page.getByRole('textbox', { name: 'Search', exact: true }).fill(heading)
        const hit = page.getByRole('listitem').filter({
          has: page.getByRole('heading', { name: heading, exact: true }),
        }).last()
        const summary = hit.getByText(`Citations (${count})`, { exact: true })
        await summary.click()
        const pending = hit.getByText(/Pending verification/)
        if (count === 4) await expect(pending).toBeVisible()
        else await expect(pending).toHaveCount(0)
        await summary.click()
      }
    })

    test('closes the command palette on the first Escape over a hovered citation', async ({ page }) => {
      await page.goto(`./#/teaching/justification${cardId}`)
      const card = page.locator(cardId)
      await card.getByRole('button', { name: 'Citation 1: James D. G. Dunn (1983)' }).hover()
      await expect(card.getByRole('region', { name: 'Citation preview' })).toBeVisible()

      const palette = page.getByRole('dialog', { name: 'Command palette' })
      await page.keyboard.press('Control+k')
      await expect(palette.getByRole('combobox')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(palette).toBeHidden()
    })

    test('dismisses a pinned citation when its chip scrolls out of view', async ({ page }) => {
      await page.goto(`./#/teaching/justification${cardId}`)
      const card = page.locator(cardId)
      const chip = card.getByRole('button', { name: 'Citation 1: James D. G. Dunn (1983)' })
      const preview = card.getByRole('region', { name: 'Citation preview' })
      await chip.click()
      await expect(preview).toBeVisible()

      await chip.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom + 60))
      await expect.poll(() => chip.evaluate((element) => element.getBoundingClientRect().bottom)).toBeLessThan(0)
      await expect(preview).toBeHidden()
      await expect(chip).toHaveAttribute('aria-expanded', 'false')
    })

    test('scrolls a deep-linked passage control below the sticky TOC', async ({ page }) => {
      await page.goto(`./#/teaching/justification?passage=${encodeURIComponent(chapter)}${cardId}`)
      const card = page.locator(cardId)
      const button = card.getByRole('button', { name: reader })
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(card.getByRole('region', { name: `Verse comparison for ${chapter}` })).toBeVisible()
      await expect(button).toBeInViewport()
      const toc = page.getByRole('navigation', { name: 'On this page' })
      await expect.poll(async () => {
        const [control, bar] = await Promise.all([button.boundingBox(), toc.boundingBox()])
        return control && bar ? control.y - (bar.y + bar.height) : -Infinity
      }).toBeGreaterThan(0)
    })

    test('previews a verified citation, dismisses it, and opens the highlighted bibliography entry', async ({ page }) => {
      await page.goto(`./#/teaching/justification${cardId}`)
      const card = page.locator(cardId)
      const chip = card.getByRole('button', { name: 'Citation 1: James D. G. Dunn (1983)' })
      const preview = card.getByRole('region', { name: 'Citation preview' })
      if (mobile) await chip.tap()
      else await chip.hover()
      await expect(preview).toBeVisible()
      await expect(preview).toContainText('The New Perspective on Paul')
      await expect(preview).toContainText('James D. G. Dunn (1983)')
      await expect(preview).toContainText('pp. 107–108')
      await expect(preview).toContainText('Editorial note:')
      await expectAccessible(page)
      await page.keyboard.press('Escape')
      await expect(preview).toBeHidden()

      if (mobile) await chip.tap()
      else await chip.focus()
      await expect(preview).toBeVisible()
      const bibliography = preview.getByRole('link', { name: 'View in bibliography →' })
      await expect(bibliography).toHaveAttribute('href', '#/data#bib-dunn-new-perspective')
      await bibliography.click()
      await expect(page).toHaveURL(/#\/data#bib-dunn-new-perspective$/)
      const row = page.locator('#bib-dunn-new-perspective')
      await expect(row).toHaveAttribute('data-targeted', 'true')
      await expect(row).toBeFocused()
      await expect(row.getByRole('heading', { name: 'Referenced by' })).toBeVisible()
      await expect(row.getByRole('link', { name: `${heading} — Justification` })).toBeVisible()
      await expect(page.locator('#bib-campbell-deliverance')).toHaveCount(0)
    })

    test('jumps to contextual backlinks from the TOC and follows public destinations', async ({ page }) => {
      await page.goto('./#/letters/romans')
      const toc = page.getByRole('navigation', { name: 'On this page' })
      if (mobile) await toc.getByRole('button', { name: 'On this page' }).click()
      await toc.getByRole('link', { name: 'Referenced by' }).click()
      const backlinks = page.getByRole('region', { name: 'Referenced by' })
      await expect(backlinks).toBeFocused()
      await expect(backlinks.getByText(/In the undisputed letters Paul argues/)).toBeVisible()
      await backlinks.locator('[href="#/letters/romans?source=src-romans-9-11"]').click()
      const drawer = page.getByRole('dialog', { name: 'Romans — sources' })
      await expect(drawer.locator('#src-romans-9-11')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
      await backlinks.getByRole('link', { name: 'Justification', exact: true }).click()
      await expect(page).toHaveURL(/#\/teaching\/justification$/)
      if (mobile) await toc.getByRole('button', { name: 'On this page' }).click()
      await toc.getByRole('link', { name: 'Referenced by' }).click()
      await expect(backlinks).toBeFocused()
      await expect(backlinks.getByText('Distortion', { exact: true })).not.toHaveCount(0)
      await backlinks.getByRole('link', { name: heading, exact: true }).click()
      await expect(page).toHaveURL(new RegExp(`#/teaching/justification${cardId}$`))
      await expect(page.locator(cardId)).toBeFocused()
    })

    test('opens the scoped passage and copies a link that preserves preview, query, and anchor', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      const url = `./?outer=keep#/teaching/justification?preview=drafts&filter=keep&passage=${encodeURIComponent(chapter)}${cardId}`
      await page.goto(url)
      const card = page.locator(cardId)
      const select = card.getByRole('combobox', { name: 'Passage', exact: true })
      await expect(card.getByRole('button', { name: reader })).toHaveAttribute('aria-expanded', 'true')
      await expect(select).toHaveValue(chapter)
      await expect(select).toBeInViewport()
      await expect(page.getByRole('combobox', { name: 'Passage', exact: true })).toHaveCount(1)
      await expect(card.getByRole('region', { name: `Verse comparison for ${chapter}` })).toBeVisible()
      await expectAccessible(page)
      await select.selectOption('Galatians 2:15–21')
      await card.getByRole('button', { name: 'Copy link' }).click()
      await expect(card.getByText('Copied', { exact: true })).toBeVisible()
      const clipboard = await page.evaluate(() => navigator.clipboard.readText())
      const copied = new URL(clipboard)
      expect(copied.searchParams.get('outer')).toBe('keep')
      const [route, anchor] = copied.hash.slice(1).split('#')
      expect(anchor).toBe(cardId.slice(1))
      const destination = new URL(route, copied.origin)
      expect(destination.pathname).toBe('/teaching/justification')
      expect(destination.searchParams.get('preview')).toBe('drafts')
      expect(destination.searchParams.get('filter')).toBe('keep')
      expect(destination.searchParams.get('passage')).toBe('Galatians 2:15–21')
      await page.goto(clipboard)
      await expect(select).toHaveValue('Galatians 2:15–21')
    })

    test('ignores unknown passages without requesting scripture text', async ({ page }) => {
      const requests: string[] = []
      page.on('request', (request) => {
        if (/\/(web|sblgnt)-paul\.json$/.test(request.url())) requests.push(request.url())
      })
      await page.goto('./#/letters/romans?passage=unknown')
      await expect(page.locator(cardId).getByRole('button', { name: reader })).toHaveAttribute('aria-expanded', 'false')
      expect(requests).toEqual([])
    })

    test('reopens the source note that shared a passage even when another note lists it', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.goto('./#/teaching/justification?source=src-works-of-law')
      const note = page.locator('#src-works-of-law')
      await note.getByRole('button', { name: reader }).click()
      await note.getByRole('combobox', { name: 'Passage' }).selectOption('Galatians 2:16')
      await note.getByRole('button', { name: 'Copy link' }).click()
      await expect(note.getByText('Copied', { exact: true })).toBeVisible()
      await page.goto(await page.evaluate(() => navigator.clipboard.readText()))
      await expect(note.getByRole('combobox', { name: 'Passage' })).toHaveValue('Galatians 2:16')
      await expect(page.locator('#src-justification-faith-language').getByRole('button', { name: reader }))
        .toHaveAttribute('aria-expanded', 'false')
    })

    test('shares the current reader instead of the arrival section', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.goto(`./#/teaching/justification?passage=${encodeURIComponent(chapter)}${cardId}`)
      await expect(page.locator(cardId).getByRole('combobox', { name: 'Passage' })).toHaveValue(chapter)
      const primary = page.locator('#primary-passages')
      await primary.getByRole('button', { name: reader }).click()
      await primary.getByRole('button', { name: 'Copy link' }).click()
      await expect(primary.getByText('Copied', { exact: true })).toBeVisible()
      await page.goto(await page.evaluate(() => navigator.clipboard.readText()))
      await expect(page).toHaveURL(/#primary-passages$/)
      await expect(primary.getByRole('combobox', { name: 'Passage' })).toHaveValue(chapter)
      await expect(page.locator(cardId).getByRole('button', { name: reader })).toHaveAttribute('aria-expanded', 'false')
    })

    test('does not reopen a closed source link elsewhere and only offers readable source passages', async ({ page }) => {
      await page.goto(`./#/teaching/law-torah?filter=keep&source=src-law-romans-7&passage=${encodeURIComponent('Romans 7:7–25')}`)
      const drawer = page.getByRole('dialog')
      await expect(drawer.locator('#src-law-romans-7').getByRole('combobox', { name: 'Passage' })).toHaveValue('Romans 7:7–25')
      for (const [id, unsupported] of [['src-works-of-law', /Dead Sea Scrolls/], ['src-galatians-1-2-vs-acts', /^Acts 9:/]] as const) {
        const note = drawer.locator(`#${id}`)
        await expect(note.getByText(unsupported)).toBeVisible()
        await note.getByRole('button', { name: reader }).click()
        await expect(note.getByRole('option', { name: unsupported })).toHaveCount(0)
      }
      await drawer.getByRole('button', { name: 'Close drawer' }).click()
      await expect(drawer).toBeHidden()
      await expect(page).toHaveURL(/#\/teaching\/law-torah\?filter=keep$/)
      await expect(page.locator('#primary-passages').getByRole('button', { name: reader })).toHaveAttribute('aria-expanded', 'false')
    })
  })
}
