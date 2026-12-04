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

  const clock = await page.evaluate(() => {
    const cityWindow = document.querySelector('.location-window')
    const track = document.querySelector('.location-track')
    const animations = [...cityWindow.getAnimations(), ...track.getAnimations()]
    const samples = []
    for (const time of [2000, 8000, 14000]) {
      animations.forEach((animation) => { animation.pause(); animation.currentTime = time })
      const frame = cityWindow.getBoundingClientRect()
      const row = [...track.children].find((item) => {
        const bounds = item.getBoundingClientRect()
        return bounds.top >= frame.top - 1 && bounds.bottom <= frame.bottom + 1
      })
      const range = document.createRange()
      range.selectNodeContents(row)
      const text = range.getBoundingClientRect()
      const suffix = cityWindow.nextElementSibling.getBoundingClientRect()
      samples.push({ city: row.textContent.trim(), fits: Math.abs(frame.width - text.width) <= 1 && Math.abs(suffix.left - frame.right) <= 1 })
    }
    animations.forEach((animation) => animation.play())
    return { animations: animations.length, samples }
  })
  assert.equal(clock.animations, 2, 'The city window and track must animate together')
  assert.ok(new Set(clock.samples.map((sample) => sample.city)).size >= 2, 'The clock must rotate through more than one city')
  assert.ok(clock.samples.every((sample) => sample.fits), 'The city window must fit each city so ", IN" stays attached')

  const copied = await page.evaluate(() => {
    const textOf = (element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      const text = selection.toString().replace(/\s+/g, ' ').trim()
      selection.removeAllRanges()
      return text
    }
    return {
      greeting: textOf(document.querySelector('.hero-copy > p')),
      roles: textOf(document.querySelector('.hero-roles')),
      label: textOf(document.querySelector('#work .section-inner > p')),
    }
  })
  assert.ok(!copied.greeting.startsWith('>'), 'The decorative prompt must not be copied')
  assert.ok(!/[[\]]/.test(copied.roles), 'Role ticker brackets must not be copied')
  assert.ok(!/\d|\/\//.test(copied.label), 'Section numbers must not be copied')

  const mutedColor = () => page.$eval('.hero-rail', (element) => getComputedStyle(element).color)
  const regularMuted = await mutedColor()
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-contrast', value: 'more' }] })
  assert.equal(await mutedColor(), 'rgb(208, 207, 195)', 'Muted text must brighten when higher contrast is requested')
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-contrast', value: 'no-preference' }] })
  assert.equal(await mutedColor(), regularMuted, 'Muted text must return to normal without the preference')

  await page.setViewport({ width: 390, height: 844 })
  await page.mouse.move(0, 0)
  const triggerBackground = () => page.$eval('.mobile-menu-trigger', (element) => getComputedStyle(element).backgroundColor)
  const closedBackground = await triggerBackground()
  await page.$eval('.mobile-menu-trigger', (element) => element.click())
  await page.waitForSelector('#mobile-menu[open]')
  await new Promise((resolve) => setTimeout(resolve, 300))
  assert.equal(await page.$eval('.mobile-menu-trigger', (element) => element.getAttribute('aria-expanded')), 'true')
  const openBackground = await triggerBackground()
  assert.notEqual(openBackground, closedBackground, 'The menu button must show an open state')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.querySelector('#mobile-menu'))

  console.log('Hero checks passed.')
})
