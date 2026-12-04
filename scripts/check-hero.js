import assert from 'node:assert/strict'
import { withBrowser, waitForReady } from './helpers/browser.js'

const skipIntro = () => sessionStorage.setItem('portfolio:intro-seen', 'true')

await withBrowser(async ({ page, browser, url }) => {
  await page.evaluateOnNewDocument(skipIntro)
  await page.setViewport({ width: 1366, height: 768 })
  await page.goto(url, { waitUntil: 'networkidle0' })
  await waitForReady(page)

  const layer = await page.evaluate(() => {
    const contours = document.querySelector('.hero-contours')
    const portrait = document.querySelector('.hero-portrait')
    const bounds = contours.getBoundingClientRect()
    const hero = document.querySelector('#home').getBoundingClientRect()
    return {
      fullWidth: Math.abs(bounds.left - hero.left) <= 1 && Math.abs(bounds.right - hero.right) <= 1,
      insideBackground: contours.closest('.technical-surface') !== null,
      paintedBeforePortrait: Boolean(contours.compareDocumentPosition(portrait) & Node.DOCUMENT_POSITION_FOLLOWING),
      decorative: contours.closest('[aria-hidden="true"]') !== null,
      lines: contours.querySelectorAll('path').length,
    }
  })
  assert.deepEqual(layer, { fullWidth: true, insideBackground: true, paintedBeforePortrait: true, decorative: true, lines: 7 },
    'Contour lines must span the hero behind the portrait as a decorative layer')

  const introContext = await browser.createBrowserContext()
  const intro = await introContext.newPage()
  await intro.setViewport({ width: 1366, height: 768 })
  await intro.goto(url, { waitUntil: 'domcontentloaded' })
  await intro.waitForSelector('[role="status"][aria-label="Loading"]')
  assert.equal(await intro.$eval('.hero-contours', (element) => getComputedStyle(element).opacity), '0',
    'Contours must stay hidden while the intro is visible')
  await waitForReady(intro)
  await intro.waitForFunction(() => getComputedStyle(document.querySelector('.hero-contours')).opacity === '1', { timeout: 5000 })
  await introContext.close()

  const client = await page.createCDPSession()
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
  assert.equal(await page.$eval('.hero-contours', (element) => getComputedStyle(element).display), 'none',
    'Decorative contours must be hidden in forced-colors mode')
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'none' }] })

  console.log('Hero checks passed.')
})
