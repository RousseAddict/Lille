import assert from 'node:assert/strict'
import { devices } from 'playwright'
import { serveSite } from './explore.js'

export async function checkCompatibility(browser) {
  const page = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' })
  const requests = [], errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => requests.push(new URL(req.url()).pathname))
  const ready = mode => page.locator('body[data-mode="' + mode + '"] #progress[hidden]').waitFor({ state: 'attached' })
  const choose = async mode => {
    await page.locator('#more').tap()
    await Promise.all([page.waitForEvent('framenavigated', f => f === page.mainFrame()), page.selectOption('#quality', mode)])
    await ready(mode)
  }
  try {
    const url = await serveSite(page, process.cwd())
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', { value: 2 })
      window.DecompressionStream = undefined
      AbortSignal.timeout = undefined
      const context = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (location.search.includes('noGL') && type === 'webgl2') return null
        if (location.search.includes('noCanvas')) return null
        return context.call(this, type, ...args)
      }
      if (location.search.includes('legacy')) {
        window.ResizeObserver = undefined
        HTMLDialogElement.prototype.showModal = undefined
        Element.prototype.replaceChildren = undefined
        String.prototype.replaceAll = undefined
        Array.prototype.at = undefined
      }
    })
    await page.goto(url + '?noGL#europe')
    await ready('map')
    assert(await page.locator('#quality option[value=ultra]').isDisabled())
    assert.equal(await page.locator('h1').innerText(), 'Lille-Europe')
    await page.goto(url + '?legacy#grand')
    await ready('map')
    const canvas = page.locator('#city')
    const pin = page.locator('#addressPin')
    // The first map frame positions the pin after the loading indicator hides.
    await pin.waitFor({ state: 'visible' })
    const initial = await pin.boundingBox()
    await page.mouse.move(70, 220)
    await page.mouse.down()
    await page.mouse.move(120, 260)
    await page.mouse.up()
    await page.waitForFunction(left => document.getElementById('addressPin').getBoundingClientRect().left > left + 40, initial.x)
    await page.locator('#in').tap()
    await page.waitForFunction(left => document.getElementById('addressPin').getBoundingClientRect().left > left + 70, initial.x)
    await page.locator('#names').tap()
    await page.waitForSelector('#names[aria-pressed=true]')
    assert(requests.some(r => r.includes('/map/h-')))
    await page.locator('#allPlaces').tap()
    await page.locator('#viewQuery').fill('121 rue pierre mau')
    await page.locator('.addressResult').first().tap()
    await pin.waitFor()
    const title = page.locator('h1')
    assert.equal(await title.textContent(), '121 Rue Pierre Mauroy')
    const hash = new URL(page.url()).hash
    assert(hash.includes('#address='))
    await choose('photos')
    await page.locator('#photoLabel').waitFor()
    assert.equal(await title.textContent(), '121 Rue Pierre Mauroy')
    assert.equal(new URL(page.url()).hash, hash)
    assert(await canvas.isHidden())
    assert(await page.locator('#poster').evaluate(img => img.naturalWidth >= 1024))
    await page.reload()
    await ready('photos')
    await page.locator('#home').tap()
    await page.locator('#tour').tap()
    await page.waitForFunction(() => document.querySelector('h1').textContent === 'Opéra de Lille', null, { timeout: 9500 })
    await page.locator('#tour').tap()
    await choose('map')
    assert.equal(await title.textContent(), 'Opéra de Lille')
    await page.goto(url + '?noCanvas&mode=auto')
    await ready('photos')
    assert(!requests.some(r => /\/(main\.js|worker\.js|assets\/|mobile\/)/.test(r)))
    await page.goto(url + '?mode=auto#europe')
    await ready('ultra')
    assert(requests.some(r => r.endsWith('/ultra/architecture.webp')))
    assert(await canvas.evaluate(el => el.width * el.height <= 230000))
    await choose('standard')
    assert.equal(await title.textContent(), 'Lille-Europe')
    assert(requests.some(r => r.endsWith('/standard/architecture.webp')))
    await page.evaluate(() => {
      const canvas = document.getElementById('city')
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    })
    await ready('map')
    assert.equal(await title.textContent(), 'Lille-Europe')
    assert.equal(await page.evaluate(() => localStorage.getItem('lille.safe')), 'map')
    assert.deepEqual(errors, [])
    console.log('Ultra, 2D and image tour, legacy search, mode changes and graphics failure recovery passed')
  } finally {
    await page.close()
  }
}
