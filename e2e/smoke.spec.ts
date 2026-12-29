import { expect, test } from '@playwright/test'

test('follows the reading path and opens a letter, a theme and the source drawer', async ({ page }) => {
  await page.goto('./')
  const main = page.getByRole('main')
  const heading = main.getByRole('heading', { level: 1 })
  const path = page.getByRole('banner').getByRole('navigation', { name: 'Reading path' })
  await expect(heading).toContainText('Take the evidence')

  await main.getByRole('link', { name: /Begin/ }).first().click()
  await expect(page).toHaveURL(/#\/letters$/)
  await expect(heading).toContainText('Seven undisputed')
  await main.locator('a[href="#/letters/romans"]').click()
  await expect(page).toHaveURL(/#\/letters\/romans$/)
  await expect(heading).toHaveText('Romans')

  await path.getByRole('link', { name: /What Paul taught/ }).click()
  await expect(page).toHaveURL(/#\/teaching$/)
  await expect(heading).toContainText('Three arguments')
  await main.getByRole('link', { name: /Justification/ }).first().click()
  await expect(page).toHaveURL(/#\/teaching\/justification$/)
  await expect(heading).toHaveText('Justification')

  await path.getByRole('link', { name: /how we know/i }).click()
  await expect(page).toHaveURL(/#\/how-we-know$/)
  await expect(heading).toHaveText('Ephesians')
  await main.getByRole('button', { name: /Sources & notes/ }).click()
  await main.getByRole('button', { name: /Open source drawer/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Authenticity sources' })
  await expect(drawer).toBeInViewport()
  await expect(drawer.getByRole('heading', { level: 3 }).first()).toBeVisible()
  await drawer.getByRole('button', { name: 'Close drawer' }).click()
  await expect(drawer).not.toBeInViewport()

  await path.getByRole('link', { name: /distort/i }).click()
  await expect(page).toHaveURL(/#\/distortions$/)
  await expect(heading).toContainText('Two caricatures persist')
})

test('finds a letter with search and shows a no-match state', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
  await page.getByRole('dialog', { name: 'Command palette' }).getByRole('option', { name: /^Search Page/ }).click()
  await expect(page).toHaveURL(/#\/search$/)
  const main = page.getByRole('main')
  const query = main.getByPlaceholder('justification, resurrection…')
  await query.fill('Romans')
  await expect(main.locator('a[href="#/letters/romans"]')).toContainText('Romans')
  await query.fill('no-matching-entry')
  await expect(main.getByText('No results for those filters.')).toBeVisible()
})

for (const [legacy, path, heading] of [
  ['corpus', 'letters', 'Fourteen writings'],
  ['themes', 'teaching', 'Three arguments'],
  ['themes/justification', 'teaching/justification', 'Justification'],
  ['lab', 'how-we-know', 'Ephesians'],
  ['caricatures', 'distortions', 'Two caricatures persist'],
]) {
  test(`redirects /${legacy} to /${path}`, async ({ page }) => {
    await page.goto(`./#/${legacy}`)
    await expect(page).toHaveURL(`./#/${path}`)
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toContainText(heading)
  })
}

test('shows Not Found with a link back to the reading', async ({ page }) => {
  await page.goto('./#/does-not-exist')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('That page is not part of this reading.')
  await main.getByRole('link', { name: 'Start at part 01' }).click()
  await expect(main.getByRole('heading', { level: 1 })).toContainText('Take the evidence')
})
