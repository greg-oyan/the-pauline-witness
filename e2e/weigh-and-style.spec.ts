import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('weight presets, keyboard sliders, and letter selection change the exploratory result', async ({ page }) => {
  await page.goto('/#/how-we-know')
  const section = page.getByRole('region', { name: 'Weigh it yourself' })
  const result = section.getByRole('status')
  await expect(result).toContainText('Leans toward a later author')
  await expect(result).toContainText('-0.500')
  await section.getByRole('button', { name: 'Early-testimony-heavy' }).click()
  await expect(result).toContainText('Leans toward Paul')
  await expect(result).toContainText('0.250')

  for (const name of ['Vocabulary', 'Style', 'Historical setting', 'Early testimony']) {
    const slider = section.getByRole('slider', { name })
    await slider.focus()
    await slider.press('Home')
    await expect(slider).toHaveValue('0')
  }
  await expect(result).toContainText('No evidence weighted')
  await section.getByRole('button', { name: 'Internal-evidence-heavy' }).click()
  await expect(result).toContainText('Leans toward a later author')
  await section.getByRole('button', { name: 'Equal weights' }).click()
  await section.getByLabel('Disputed letter').selectOption('2thessalonians')
  await expect(result).toContainText('No directional lean')
  await expect(section).toContainText('different pastoral problem')

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})

test('Style Lab switches all methods, sample lengths and comparison groups', async ({ page }) => {
  await page.goto('/#/how-we-know')
  await page.getByRole('link', { name: 'Compare Greek texts in the SBLGNT Style Lab' }).click()
  await expect(page.getByRole('heading', { name: 'SBLGNT Style Lab' })).toBeVisible()
  await expect(page.getByText('Style statistics cannot settle authorship')).toBeVisible()
  const romans = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Romans' }) })
  await expect(romans.getByRole('cell').first()).toHaveText('500')
  await expect(page.getByRole('row', { name: /Philemon/ })).toContainText('Full text (shorter)')
  await page.getByLabel('Sample length').selectOption('1000')
  await expect(romans.getByRole('cell').first()).toHaveText('1,000')

  await page.getByLabel('Genre / control group').selectOption('disputed')
  await expect(page.getByRole('row', { name: /Titus/ })).toContainText('Full text (shorter)')
  await expect(romans).toHaveCount(0)
  await page.getByLabel('Genre / control group').selectOption('controls')
  for (const book of ['Luke', 'Acts', 'Hebrews', '1 Peter']) {
    await expect(page.getByRole('rowheader', { name: book })).toBeVisible()
  }
  await page.getByLabel('Sample length').selectOption('full')
  const luke = page.getByRole('row', { name: /^Luke/ })
  await expect(luke.getByRole('cell').first()).not.toHaveText('1,000')
  const method = page.getByRole('combobox', { name: 'Method', exact: true })
  await method.selectOption('richness')
  await expect(luke).toContainText('MATTR:')
  await method.selectOption('hapax')
  await expect(luke.getByRole('cell').last()).toHaveText(/%$/)
  await method.selectOption('functionWords')
  for (const word of ['καί', 'δέ', 'γάρ', 'οὖν', 'ἐν', 'εἰς']) {
    await expect(luke.getByText(word, { exact: true })).toBeVisible()
  }
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'SBLGNT Style Lab' })).toHaveAttribute('href', '#/style-lab')
  await expect(page.getByRole('link', { name: 'CC BY 4.0' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})
