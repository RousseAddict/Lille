import assert from 'node:assert/strict'
import { devices } from 'playwright'
import { serveSite } from './explore.js'

export async function checkPhone(browser) {
  const page = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' })
  const errors = []
  const requests = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('request', (req) => requests.push(new URL(req.url()).pathname))
  page.on('response', (res) => {
    if (!res.ok()) errors.push(res.url())
  })
  try {
    const url = await serveSite(page, process.cwd())
    await page.goto(url + '#rihour')
    await page.locator('#progress[hidden]').waitFor({ state: 'attached' })
    assert.equal(await page.locator('h1').textContent(), 'Place Rihour')
    const canvas = page.locator('#city')
    assert(await canvas.evaluate((el) => el.width * el.height <= 650000))
    assert(requests.includes('/Lille/mobile/tiles.json'))
    assert(requests.some((path) => path.endsWith('.bin')))
    assert(!requests.some((path) => path.includes('/assets/') || path.endsWith('/worker.js')))

    const angle = () => page.locator('#needle').evaluate((el) => el.style.transform)
    const initial = await angle()
    const session = await page.context().newCDPSession(page)
    const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
    const toggle = page.locator('#toggleViews')
    const strip = page.locator('#places')
    const swipe = async (dy) => {
      const rect = await toggle.boundingBox()
      const x = Math.round(rect.x + rect.width / 2)
      const y = Math.round(rect.y + rect.height / 2)
      await touch('touchStart', [{ x, y }])
      await touch('touchMove', [{ x, y: y + dy }])
      await touch('touchEnd', [])
    }
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    assert(await strip.isHidden())
    await swipe(-55)
    await strip.waitFor({ state: 'visible' })
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
    await swipe(55)
    await strip.waitFor({ state: 'hidden' })
    assert.equal(await angle(), initial, 'swiping the title does not rotate the map')
    await touch('touchStart', [{ x: 150, y: 300 }])
    for (let x = 160; x <= 230; x += 10) await touch('touchMove', [{ x, y: 310 }])
    await touch('touchEnd', [])
    await page.waitForFunction(
      (start) => document.getElementById('needle').style.transform !== start,
      initial,
    )
    await page.locator('#allPlaces').tap()
    const search = page.getByRole('searchbox')
    assert(await search.evaluate((el) => document.activeElement !== el), 'browse without the keyboard')
    await search.tap()
    await search.fill('vieux lille')
    const field = await search.boundingBox()
    const result = page.locator('#locations').getByRole('button', { name: 'Porte de Gand' })
    await result.scrollIntoViewIfNeeded()
    assert.deepEqual(await search.boundingBox(), field, 'search stays above scrolling results')
    await result.tap()
    assert.equal(await page.locator('h1').textContent(), 'Porte de Gand')
    assert(await strip.isHidden(), 'search keeps the panel collapsed')
    await toggle.tap()
    await page.waitForFunction(() => {
      const card = document.querySelector('#places [aria-current="true"]').getBoundingClientRect()
      const strip = document.getElementById('places').getBoundingClientRect()
      return card.width && card.left >= strip.left && card.right <= strip.right
    })
    await toggle.tap()
    assert(await strip.isHidden())
    const original = await page.evaluateHandle(() => document)
    await canvas.evaluate((el) => {
      const ext = el.getContext('webgl2').getExtension('WEBGL_lose_context')
      el.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 150), { once: true })
      ext.loseContext()
    })
    await page.locator('#progress').waitFor({ state: 'visible' })
    await page.locator('#progress').waitFor({ state: 'hidden' })
    assert(await page.evaluate((doc) => doc === document, original))
    for (const hash of ['leeds', 'crowne', 'grandpalais', 'zenith', 'javary', 'port', 'fives', 'grand']) {
      const nextTile = page.waitForResponse((res) => res.url().endsWith('.bin'))
      await page.evaluate((hash) => {
        location.hash = hash
      }, hash)
      await nextTile
    }
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForFunction(
      () => document.getElementById('city').width > document.getElementById('city').height,
    )
    await page.waitForLoadState('networkidle')
    await toggle.tap()
    await page.locator('#places button[title="Boulevard Carnot · rue de la Clef"]').tap()
    const title = await page.locator('h1').boundingBox()
    assert(title.x + title.width <= (await strip.boundingBox()).x, 'landscape title clears thumbnails')
    await page.locator('#next').tap()
    assert.equal(await page.locator('h1').textContent(), 'Boulevard Carnot · rue des Arts')
    await page.evaluate(() => {
      const next = document.getElementById('next')
      for (let i = 0; i < 120; i++) next.click()
      document.getElementById('home').click()
      next.click()
      next.click()
    })
    await page.waitForURL(url + '#parvis')
    assert.equal(await page.locator('h1').textContent(), 'Opéra · parvis')
    assert(await canvas.evaluate((el) => !el.getContext('webgl2').isContextLost()))
    assert.deepEqual(errors, [])
    console.log('Phone model, touch navigation, context recovery and rotation passed')
  } finally {
    await page.close()
  }
}
