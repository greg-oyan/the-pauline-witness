import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const readerLabel = 'Read passage (English + Greek)'
const draftLabel = "Draft — pending Greg's approval"
const verseData = /\/data\/(sblgnt|web)-paul\.json$/

test('loads actual English and Greek only on demand and lets readers change the citation', async ({ page }) => {
  const requests: string[] = []
  let release = () => {}
  const gate = new Promise<void>((resolve) => { release = resolve })
  await page.route(verseData, async (route) => {
    requests.push(route.request().url())
    await gate
    await route.continue()
  })
  await page.goto('./#/letters/1corinthians')
  const card = page.getByRole('article').filter({ hasText: '1 Corinthians 15:3–7' }).last()
  const toggle = card.getByRole('button', { name: readerLabel })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(requests).toEqual([])
  await toggle.click()
  await expect(card.getByRole('status')).toHaveText('Loading English and Greek texts…')
  release()

  const verses = card.getByRole('region', { name: 'Verse comparison for 1 Corinthians 15:3–7' })
  await expect(verses.getByText(/Christ died for our sins according to the Scriptures/)).toBeVisible()
  await expect(verses.locator('[lang="grc"]').first()).toContainText('Χριστὸς ἀπέθανεν')
  await expect(verses.getByRole('listitem')).toHaveCount(5)
  await expect(card.getByRole('link', { name: 'public domain' })).toHaveAttribute('href', /ebible\.org/)
  await expect(card.getByRole('link', { name: 'CC BY 4.0' })).toBeVisible()
  await card.getByLabel('Passage', { exact: true }).selectOption('Galatians 1:18–19')
  await expect(card.getByRole('region', { name: 'Verse comparison for Galatians 1:18–19' }).getByRole('listitem')).toHaveCount(2)
  expect(requests).toHaveLength(2)

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})

test('reports offline and HTTP failures and can retry successfully', async ({ page, context }) => {
  await page.goto('./#/letters/1corinthians')
  const card = page.getByRole('article').filter({ hasText: '1 Corinthians 15:3–7' }).last()
  await context.setOffline(true)
  await card.getByRole('button', { name: readerLabel }).click()
  await expect(card.getByRole('status')).toContainText('You’re offline')
  await context.setOffline(false)
  await page.route('**/data/web-paul.json', (route) => route.fulfill({ status: 503, body: 'Unavailable' }))
  await card.getByRole('button', { name: 'Retry loading passage' }).click()
  await expect(card.getByRole('status')).toContainText('could not load')
  await page.unroute('**/data/web-paul.json')
  await card.getByRole('button', { name: 'Retry loading passage' }).click()
  await expect(card.getByRole('region', { name: 'Verse comparison for 1 Corinthians 15:3–7' })).toBeVisible()
})

test('only lists and opens a scaffold in draft preview, with draft labels and an accessible detail view', async ({ page }) => {
  await page.goto('./#/letters/philemon')
  await expect(page).toHaveURL(/#\/letters$/)
  await expect(page.getByRole('heading', { name: 'Philemon', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Philemon/ })).toHaveCount(0)
  await expect(page.getByText('Draft', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Romans/ })).not.toHaveCount(0)

  await page.goto('./#/letters?preview=drafts')
  const draft = page.getByRole('link', { name: /Philemon.*Draft/ })
  await expect(draft.getByText('Draft', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Acts.*Draft/ })).toHaveCount(0)
  await draft.click()
  await expect(page).toHaveURL(/#\/letters\/philemon\?preview=drafts$/)
  await expect(page.getByRole('heading', { name: 'Letter to Philemon', exact: true })).toBeVisible()
  await expect(page.getByText(draftLabel, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Movement of the letter/ }).click()
  await expect(page.getByRole('heading', { name: 'Welcome and obligation' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
  await page.getByRole('link', { name: '← The letters' }).click()
  await expect(page).toHaveURL(/#\/letters\?preview=drafts$/)

  await page.goto('./?preview=drafts#/letters/hebrews')
  await expect(page.getByText(draftLabel, { exact: true })).toBeVisible()
})
