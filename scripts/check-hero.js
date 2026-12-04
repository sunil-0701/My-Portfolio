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

  console.log('Hero checks passed.')
})
