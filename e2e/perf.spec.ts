import { expect, test } from '@playwright/test'

test('makes the home heading readable under simulated mid-range phone conditions', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    baseURL: 'http://127.0.0.1:4173',
  })
  try {
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: 1_600_000 / 8,
      uploadThroughput: 750_000 / 8,
      latency: 150,
    })

    await page.goto('./', { waitUntil: 'commit' })
    const heading = page.getByRole('main').getByRole('heading', { level: 1 })
    await expect(heading).toBeInViewport()
    const headingMs = await page.evaluate(() => performance.now())
    await expect.poll(() => page.evaluate(
      () => performance.getEntriesByName('first-contentful-paint').length,
    )).toBe(1)
    const fcpMs = await page.evaluate(
      () => performance.getEntriesByName('first-contentful-paint')[0].startTime,
    )
    const readableMs = Math.max(fcpMs, headingMs)
    console.log(`Mobile: FCP ${Math.round(fcpMs)} ms; main heading in viewport ${Math.round(headingMs)} ms; readable ${Math.round(readableMs)} ms`)
    expect(readableMs).toBeLessThan(2500)
  } finally {
    await context.close()
  }
})
