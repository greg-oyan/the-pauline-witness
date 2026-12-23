import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('links to data, downloads every format, and copies both citations', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Data & Citation' }).click()
  await expect(page).toHaveURL('./#/data')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data & Citation')
  await expect(page.getByRole('table')).toContainText('v0.1.0')
  await expect(page.getByRole('table')).toContainText('v0.2.0')

  for (const [id, title] of [['corpus', 'Corpus'], ['evidence-cards', 'Evidence Cards'], ['themes', 'Themes'], ['verified-bibliography', 'Verified Bibliography']]) {
    for (const format of ['JSON', 'CSV']) {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: `Download ${format} for ${title}` }).click(),
      ])
      expect(download.suggestedFilename()).toBe(`${id}-v0.2.0.${format.toLowerCase()}`)
      expect(await download.failure()).toBeNull()
    }
  }
  for (const [label, file, contents] of [
    ['CITATION.cff', 'CITATION.cff', 'cff-version: 1.2.0'],
    ['BibTeX', 'the-pauline-witness.bib', '@misc{oyan-pauline-witness,'],
  ]) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: `Download ${label}` }).click(),
    ])
    expect(download.suggestedFilename()).toBe(file)
    expect(await download.failure()).toBeNull()
    await page.getByRole('button', { name: `Copy ${label}` }).click()
    await expect(page.getByRole('status').getByText(`${file} copied.`)).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(contents)
  }
})

test('keeps downloads available when the clipboard fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error()) } })
  })
  await page.goto('./#/data')
  await page.getByRole('button', { name: 'Copy BibTeX' }).click()
  await expect(page.getByRole('status').getByText(/Could not copy/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download BibTeX' })).toBeEnabled()
})

test('has no serious or critical axe violations on the Data & Citation page', async ({ page }) => {
  await page.goto('./#/data')
  await expect(page.getByRole('heading', { name: 'Data & Citation' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})
