import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('shows page-verified supporting and dissenting works beside the confidence label', async ({ page }) => {
  await page.goto('./#/teaching/justification')
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Gentiles are justified apart from works of the law' }) }).last()
  await expect(card.getByText('Broad consensus', { exact: true })).toBeVisible()
  await card.getByText('Citations (3)', { exact: true }).click()
  await expect(card.getByRole('link', { name: 'The New Perspective on Paul', exact: true })).toHaveAttribute('href', /\.pdf#page=13$/)
  await expect(card.getByText(/pp\. 107–108/)).toBeVisible()
  await expect(card.getByText(/^dissenting$/i)).toBeVisible()
  await expect(card.getByText(/pp\. 79–80/)).toBeVisible()
  await expect(page.getByText(/Pending verification|Douglas A\. Campbell/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'What would change this view?' })).toHaveCount(0)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})

for (const url of ['./#/teaching/justification?preview=drafts', './?preview=drafts#/teaching/justification']) {
  test(`makes pending work and approval drafts available only in preview (${url})`, async ({ page }) => {
    await page.goto(url)
    const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Gentiles are justified apart from works of the law' }) }).last()
    await card.getByText('Citations (4)', { exact: true }).click()
    await expect(card.getByText(/Pending verification/)).toBeVisible()
    await expect(card.getByRole('link', { name: /The Deliverance of God/ })).toBeVisible()
    await card.getByRole('button', { name: 'What would change this view?' }).click()
    await expect(card.getByText("Draft — pending Greg's approval")).toBeVisible()
    await expect(card.getByText(/Reassess the claim if/)).toBeVisible()
  })
}

test('links the authorship confidence label and source drawer note to their verified work', async ({ page }) => {
  await page.goto('./#/how-we-know')
  const caseSummary = page.getByRole('complementary').filter({ hasText: 'The case against Pauline authorship' })
  await caseSummary.getByText('Citations (1)', { exact: true }).click()
  await expect(caseSummary.getByRole('link', { name: 'Ephesians', exact: true })).toHaveAttribute('href', /unige:132883/)
  await expect(caseSummary.getByText(/· p\. 11/)).toBeVisible()
  await page.getByRole('button', { name: /Sources & notes/ }).click()
  await page.getByRole('button', { name: /Open source drawer/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Authenticity sources' })
  await drawer.getByText('Citations (1)', { exact: true }).click()
  await expect(drawer.getByRole('link', { name: 'Ephesians', exact: true })).toBeVisible()
})
