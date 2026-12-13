import { devices } from 'playwright'
import assert from 'node:assert/strict'
import { coordinates, readScene, reportLink, site, validReport } from '../src/reportData.js'

export async function checkReports(browser, { live = false, capture = false, desktop = false } = {}) {
  const page = await browser.newPage({
    ...(desktop ? { viewport: { width: 1366, height: 850 } } : devices['iPhone 13']),
    locale: 'fr-FR',
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const reports = []
  const snapshot = async (name) => {
    if (capture)
      await page.screenshot({ path: name + (desktop ? '-desktop' : '') + '.jpg', scale: 'css', quality: 85 })
  }
  try {
    // No report leaves this browser, including when checking a deployed build.
    await page.route('**/*', async (route) => {
      const request = route.request()
      if (request.url().endsWith('/reports') && request.method() === 'POST') {
        reports.push(request.postDataJSON())
        if (reports.length === 1) return route.abort()
        if (reports.length === 2) {
          return route.fulfill({
            status: 429,
            json: {},
            headers: {
              'Access-Control-Allow-Origin': new URL(site).origin,
              'Access-Control-Expose-Headers': 'Retry-After',
              'Retry-After': '120',
            },
          })
        }
        return route.fulfill({
          status: 201,
          json: { number: 42 },
          headers: { 'Access-Control-Allow-Origin': new URL(site).origin },
        })
      }
      if (request.method() === 'OPTIONS')
        return route.fulfill({
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': new URL(site).origin,
            'Access-Control-Allow-Headers': 'content-type',
            'Access-Control-Allow-Methods': 'POST',
          },
        })
      if (request.method() !== 'GET' || !request.url().startsWith(site)) return route.abort()
      if (live) return route.continue()
      const file = new URL(request.url()).pathname.slice(new URL(site).pathname.length) || 'index.html'
      if (!/^[\w./-]+$/.test(file) || file.includes('..')) return route.abort()
      return route.fulfill({ path: process.cwd() + '/dist/' + file })
    })
    const ready = () => page.locator('#progress[hidden]').waitFor({ state: 'attached', timeout: 60000 })
    const visible = (id) => page.locator('#' + id).isVisible()
    const press = (id) => (desktop ? page.locator('#' + id).click() : page.locator('#' + id).tap())
    await page.goto(site)
    await ready()
    await page.waitForLoadState('networkidle')
    await snapshot('initial')
    await press('report')
    assert(await visible('reportTarget'))
    await snapshot('pick')
    await page.mouse.move(172, 320)
    await page.mouse.down()
    await page.mouse.move(232, 350, { steps: 6 })
    await page.mouse.up()
    assert(!(await visible('reportDialog')))
    await press('reportCancel')
    await page.keyboard.press('p')
    const { width, height } = page.viewportSize()
    if (desktop) await page.mouse.click(width / 2, height / 2)
    else await page.touchscreen.tap(width / 2, height / 2)
    await page.locator('#reportDialog').waitFor({ timeout: 4000 })
    const comment = 'Un étage manque / roof & stone @test'
    await page.locator('#reportComment').fill(comment)
    assert(!(await visible('gallery')))
    await press('reportMove')
    await press('reportCenter')
    assert.equal(await page.locator('#reportComment').inputValue(), comment)
    await snapshot('form')
    await press('reportPreview')
    assert(await visible('reportPin'))
    assert(!(await visible('reportDialog')))
    await press('reportCenter')
    assert.equal(await page.locator('#reportComment').inputValue(), comment)
    const url = await page.locator('#reportPreview').getAttribute('href')
    const scene = readScene(new URL(url).hash)
    assert(scene && !url.includes('roof'))
    await press('reportSend')
    await page.waitForFunction(() =>
      document.querySelector('#reportStatus').textContent.includes('confirmation'),
    )
    assert.equal(await page.locator('#reportComment').inputValue(), comment)
    await press('reportSend')
    await page.locator('#reportLink[href*="/issues/new?"]').waitFor()
    assert.match(await page.locator('#reportStatus').textContent(), /Réessaie à \d+:\d+/)
    assert.equal(await page.locator('#reportComment').inputValue(), comment)
    const manual = new URL(await page.locator('#reportLink').getAttribute('href'))
    assert(manual.searchParams.get('body').includes(url))
    assert(manual.searchParams.get('body').includes('Un étage manque'))
    await snapshot('limit')
    await page.evaluate(() => {
      const button = document.getElementById('reportSend')
      button.click()
      button.click()
    })
    await page.locator('#reportLink[href$="/42"]').waitFor()
    assert.equal(reports.length, 3)
    assert.deepEqual(reports[0], reports[1])
    assert.deepEqual(reports[1], reports[2])
    assert(validReport(reports[0]))
    assert.equal(reportLink(reports[0]), url)
    assert.equal(reports[0].mobile, !desktop)
    console.log('Selected point', coordinates(scene.point), scene.point.y, reports[0].street)
    await press('reportClose')
    await page.goto(url)
    await page.reload()
    await ready()
    await page.locator('#reportPin').waitFor()
    await page.waitForLoadState('networkidle')
    await snapshot('restored')
    const pos = await page.locator('#reportPin').boundingBox()
    assert(Math.abs(pos.x + pos.width / 2 - width / 2) < 8)
    assert(Math.abs(pos.y + 0.93 * pos.height - height / 2) < 8)
    assert(!(await visible('reportDialog')))
    await page.goto(site + '#rihour')
    await page.waitForFunction(() => document.querySelector('h1').textContent === 'Place Rihour')
    assert(!(await visible('reportPin')))
    assert.equal(reports.length, 3)
    assert.deepEqual(errors, [])
    console.log('Report picker, drag, cancel, draft, retry, double tap and deep link passed')
  } finally {
    await page.close()
  }
}
