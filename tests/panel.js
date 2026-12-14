import assert from 'node:assert/strict'
import { devices } from 'playwright'
import { serveSite } from './explore.js'

// CSS pixels, including simulated camera cutouts and home indicators.
const sizes = [
  [320, 568], [360, 500], [375, 667], [390, 844, 0, 47, 34], [430, 932, 0, 59, 34],
  [520, 340], [568, 320], [667, 375], [844, 390, 47, 0, 21], [915, 412],
  [768, 1024, 0, 24, 20], [1024, 768], [1366, 1024],
]

function measure([width, height, side = 0, top = 0, bottom = 0]) {
  const $ = (selector) => document.querySelector(selector)
  const box = (selector) => $(selector).getBoundingClientRect()
  const failures = []
  const check = (ok, why) => { if (!ok) failures.push(why) }
  const near = (a, b) => Math.abs(a - b) <= 1
  const style = $('main').style
  for (const [edge, inset] of Object.entries({ left: side, right: side, top, bottom }))
    style.setProperty('--safe-' + edge, inset + 'px')
  const flat = document.body.classList.contains('flat')
  const photos = document.body.dataset.mode === 'photos'
  const panel = $('#viewPanel')
  const strip = $('#places')
  const test = (expanded) => {
    const p = box('#viewPanel'), rail = box('aside')
    const heading = box('#toggleViews'), tour = box('#tour'), search = box('#allPlaces')
    const landscape = box('#mapTools').left > p.right
    const limit = landscape ? box('#mapTools').left - 12 : width - side - 12
    check(near(p.left - side - 12, limit - p.right), 'centred in available space')
    check(near(p.bottom, height - bottom - 28) && p.bottom < box('#credit').top, 'bottom inset')
    if (!photos) check(rail.top >= box('header').bottom + 6 && rail.right <= width - side - 12, 'tools clear header and edge')
    if (!photos) check(landscape ? rail.left >= p.right + 12 : rail.bottom <= p.top - 6, 'tools clear panel')
    check(near(tour.left - heading.right, 8) && near(search.left - tour.right, 8), 'button spacing')
    check(near(heading.left - p.left, 8) && near(heading.top - p.top, 8), 'heading inset')
    check(box('h1').right <= tour.left && $('h1').scrollWidth <= $('h1').clientWidth + 1, 'title fit')
    check(panel.scrollWidth <= panel.clientWidth + 1 && panel.scrollHeight <= panel.clientHeight + 1, 'panel fit')
    const tools = photos ? [] : flat ? ['in', 'out', 'names'] : ['in', 'out', 'tiltUp', 'tiltDown', 'names', 'top', 'compass']
    for (const id of ['tour', 'allPlaces', ...tools]) {
      const r = box('#' + id)
      check(r.width >= 44 && r.height >= 44, id + ' tap area')
    }
    check(!!strip.clientWidth === expanded && !!$('#prev').clientWidth === expanded, 'expansion state')
    if (!expanded) return
    const nav = box('#places'), prev = box('#prev'), next = box('#next')
    check(near(nav.right, p.right - 8) && near(prev.left, p.left + 8) && near(next.bottom, p.bottom - 8), 'inner margins')
    check(near(prev.width, next.width) && near(next.left - prev.right, 8), 'equal navigation buttons')
    check(nav.left >= next.right + 7 || nav.bottom <= prev.top - 7, 'thumbnails clear navigation')
    for (const x of [0, strip.scrollWidth / 2, strip.scrollWidth]) {
      strip.scrollLeft = x
      const cards = [...strip.children].map((card) => card.getBoundingClientRect())
        .filter((c) => c.right > nav.left && c.left < nav.right)
      check(near(cards[0].left, nav.left + 4) && near(cards.at(-1).right, nav.right - 4), 'complete cards and rings')
      check(near(cards[0].top, nav.top + 4) && near(cards[0].bottom, nav.bottom - 4), 'vertical ring clearance')
    }
  }
  const original = $('h1').textContent
  test(false)
  $('#toggleViews').click()
  test(true)
  $('h1').textContent = 'EuraTechnologies'
  $('h1').classList.add('long')
  const singleLine = () => box('h1').height <= parseFloat(getComputedStyle($('h1')).lineHeight) + 1
  check(singleLine(), 'expanded mill title')
  $('#toggleViews').click()
  check(singleLine(), 'collapsed mill title')
  $('#toggleViews').click()
  $('h1').classList.remove('long')
  $('h1').textContent = 'Boulevard de Strasbourg · depuis la Porte des Postes'
  test(true)
  $('#toggleViews').click()
  test(false)
  $('#addressInfo').hidden = false
  $('#locality').textContent = '59800 Lille'
  $('h1').textContent = '2 Avenue du Président John-Fitzgerald Kennedy'
  test(false)
  $('#toggleViews').click()
  test(true)
  $('#toggleViews').click()
  $('#addressInfo').hidden = true
  $('h1').textContent = original
  return failures
}

export async function checkPanel(browser, mode = 'standard') {
  const page = await browser.newPage({ ...devices['iPhone 13 Pro Max'], locale: 'en-US', reducedMotion: 'reduce' })
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', { value: undefined })
      Object.defineProperty(navigator, 'hardwareConcurrency', { value: 4 })
    })
    const url = await serveSite(page, process.cwd())
    await page.goto(mode === 'standard' ? url : url + '?mode=' + mode)
    await page.locator('#progress[hidden]').waitFor({ state: 'attached' })
    assert.equal(await page.locator('body').getAttribute('data-mode'), mode)
    if (mode === 'standard') {
      assert.equal(await page.locator('#quality').inputValue(), 'auto')
      assert.equal(await page.locator('#quality option:checked').textContent(), 'Auto · Standard')
      const textures = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name))
      assert(textures.some((path) => path.endsWith('/standard/architecture.webp')))
      assert(!textures.some((path) => path.includes('/light/')))
      assert(await page.locator('#city').evaluate((el) => el.width * el.height > 380000 && el.width * el.height <= 650000))
    }
    await page.evaluate(() => document.fonts.ready)
    const issues = []
    for (const size of sizes) {
      const [width, height] = size
      await page.setViewportSize({ width, height })
      const errors = await page.evaluate(measure, size)
      if (errors.length) issues.push([width, height, ...new Set(errors)])
    }
    assert.deepEqual(issues, [])
    console.log(mode, 'Tour panel and map controls fit', sizes.length, 'touch layouts')
  } finally {
    await page.close()
  }
}
