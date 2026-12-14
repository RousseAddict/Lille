import assert from 'node:assert/strict'
import { devices } from 'playwright'
import { serveSite } from './explore.js'
import { site } from '../src/reportData.js'

export async function checkAddresses(browser) {
  for (const mode of ['website', 'phone', 'standalone']) {
    const phone = mode === 'phone', offline = mode === 'standalone'
    const page = await browser.newPage({
      ...(phone ? devices['iPhone 13'] : { viewport: { width: 1100, height: 720 } }),
      reducedMotion: phone ? 'no-preference' : 'reduce',
      locale: phone ? 'fr-FR' : 'en-US',
    })
    const errors = [], requests = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (req) => {
      if (req.url().startsWith('http')) requests.push(req.url())
    })
    try {
      const entry = offline ? 'file://' + process.cwd() + '/Lille.html' : await serveSite(page, process.cwd())
      if (offline) await page.context().setOffline(true)
      const ready = () => page.locator('#progress[hidden]').waitFor({ state: 'attached', timeout: 60000 })
      const title = () => page.locator('h1').textContent()
      const pin = page.locator('#addressPin')
      const query = page.getByRole('searchbox')
      const hits = page.locator('#locations .addressResult')
      const click = (locator) => phone ? locator.tap() : locator.click()
      const open = async () => {
        if (phone) {
          await page.locator('#allPlaces').tap()
          await query.tap()
        } else await page.keyboard.press('/')
      }
      await page.goto(entry)
      await ready()
      assert(!requests.some((url) => url.endsWith('addresses.bin')))
      await open()
      await query.fill('121 rue pierre mau')
      await hits.first().waitFor()
      assert.equal(await hits.count(), 2)
      assert.match(await hits.first().textContent(), /^121 Rue Pierre Mauroy/)
      assert.equal(await title(), 'Grand’Place')
      if (phone) await hits.first().tap()
      else {
        await page.keyboard.press('ArrowDown')
        assert(await hits.first().evaluate((el) => el === document.activeElement))
        await page.keyboard.press('ArrowUp')
        await page.keyboard.press('Enter')
      }
      await pin.waitFor()
      await page.waitForFunction(() => {
        const pin = document.getElementById('addressPin')
        return document.getElementById('coordinates').textContent.startsWith('50.6343') &&
          Math.abs(parseFloat(pin.style.left) - 50) < 0.01
      })
      assert.equal(await title(), '121 Rue Pierre Mauroy')
      assert.equal(await page.locator('.card[aria-current="true"]').count(), 0)
      const box = await pin.boundingBox()
      assert(Math.abs(box.x + box.width / 2 - page.viewportSize().width / 2) < 3)
      assert(box.y + box.height < (await page.locator('h1').boundingBox()).y)
      if (phone) {
        assert(await page.locator('#places').isHidden())
        await page.emulateMedia({ reducedMotion: 'reduce' })
      }
      // Keep the real clipboard untouched and cover the manual fallback too.
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (text) => { window.copiedLink = text } },
        })
      })
      await click(page.locator('#copyAddress'))
      const link = await page.evaluate(() => window.copiedLink)
      const hash = '#address=121+Rue+Pierre+Mauroy&at=312,314'
      assert.equal(link, site + hash)
      if (!offline) await page.waitForURL(entry + hash)
      await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw Error('denied') } })
      await click(page.locator('#copyAddress'))
      assert.equal(await page.locator('#addressLink:visible').inputValue(), link)
      await click(page.locator('#clearAddress'))
      assert(await pin.isHidden())
      assert.equal(await title(), 'Lille')
      if (!offline) await page.waitForURL(entry)
      await open()
      await query.fill('Rue Nationale')
      await click(hits.first())
      await pin.waitFor()
      assert.equal(await title(), 'Rue Nationale')
      assert.match(await page.locator('#addressLink').inputValue(), /#address=Rue\+Nationale&at=/)
      await page.keyboard.press('Home')
      assert.equal(await title(), 'Grand’Place')
      assert(await pin.isHidden())
      assert.equal(requests.filter((url) => url.endsWith('/addresses.bin')).length, offline ? 0 : 1)
      await page.goto('about:blank')
      await page.goto(entry + hash)
      await ready()
      assert.equal(await title(), '121 Rue Pierre Mauroy')
      assert(await pin.isVisible())
      if (phone) {
        const clearPanel = () => page.waitForFunction(() => {
          const pin = document.getElementById('addressPin').getBoundingClientRect()
          const panel = document.getElementById('viewPanel').getBoundingClientRect()
          return pin.top > 0 && pin.bottom <= panel.top - 12 && Math.abs(pin.x + pin.width / 2 - innerWidth / 2) < 2
        })
        await page.locator('#toggleViews').tap()
        await clearPanel()
        for (const [width, height] of [[320, 568], [568, 320], [844, 390]]) {
          await page.setViewportSize({ width, height })
          await clearPanel()
        }
        await page.locator('#toggleViews').tap()
        await clearPanel()
        assert.equal(await title(), '121 Rue Pierre Mauroy')
      }
      const offset = () => Math.abs(parseFloat(document.getElementById('addressPin').style.left) - 50) > 0.1
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(offset)
      await page.keyboard.press('r')
      await page.waitForFunction(() => Math.abs(parseFloat(document.getElementById('addressPin').style.left) - 50) < 0.01)
      assert(await pin.isVisible())
      await page.keyboard.press('Escape')
      assert(await pin.isHidden())
      if (offline) assert.deepEqual(requests, [])
      assert.deepEqual(errors, [])
      console.log('Address search, pin, sharing and direct links passed on', mode)
    } finally {
      await page.close()
    }
  }
}
