import assert from 'node:assert/strict'
import { devices } from 'playwright'
import { serveSite } from './explore.js'

export async function checkPhone(browser) {
  const page = await browser.newPage({ ...devices['iPhone 13'], locale: 'fr-CA', reducedMotion: 'reduce' })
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

    const more = page.locator('#more')
    const tools = page.locator('#options')
    const controls = page.locator('aside')
    assert(await more.isVisible() && await tools.isHidden() && await page.locator('#report').isVisible())
    await more.tap()
    await page.locator('#light').tap()
    await page.locator('#times button').first().tap()
    assert.equal(await page.locator('#time').textContent(), 'Matin')
    assert(await tools.isHidden())
    await more.tap()
    await page.locator('#light').tap()
    await page.locator('#help').tap()
    assert(await page.locator('#touchGuide').isVisible())
    assert.match(await page.locator('#guide').innerText(), /deux doigts/)
    assert.doesNotMatch(await page.locator('#guide').innerText(), /Press |Ctrl|click|Right-drag|Arrow keys/)
    await page.locator('#guide').evaluate((el) => (el.scrollTop = el.scrollHeight))
    assert((await page.locator('#close').boundingBox()).y > 0, 'close stays reachable after scrolling')
    await page.locator('#close').tap()
    assert(await tools.isHidden())
    await more.tap()
    await page.touchscreen.tap(110, 425)
    assert(await tools.isHidden() && await controls.isVisible())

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
    assert(await controls.isHidden(), 'one-finger orbit hides side controls')
    assert(await page.locator('#allPlaces').isVisible() && await more.isVisible())
    await touch('touchEnd', [])
    await page.waitForFunction(
      (start) => document.getElementById('needle').style.transform !== start,
      initial,
    )
    await page.touchscreen.tap(150, 300)
    assert(await controls.isVisible(), 'tap brings controls back')
    await touch('touchStart', [{ id: 1, x: 90, y: 320 }, { id: 2, x: 210, y: 320 }])
    await touch('touchMove', [{ id: 1, x: 60, y: 350 }, { id: 2, x: 270, y: 350 }])
    assert(await controls.isHidden(), 'pinch hides side controls')
    await touch('touchEnd', [])
    assert(await controls.isHidden(), 'controls stay hidden briefly after the gesture')
    await controls.waitFor({ state: 'visible', timeout: 4000 })
    await touch('touchStart', [{ x: 100, y: 310 }])
    await touch('touchMove', [{ x: 130, y: 330 }])
    await touch('touchCancel', [])
    assert(await controls.isVisible(), 'cancelled gesture restores controls')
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
    await more.tap()
    await page.locator('#resetOption').tap()
    assert(await tools.isHidden(), 'landscape reset closes the menu')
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
