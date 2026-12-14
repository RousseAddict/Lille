// Refresh the image tour from the same full-detail model used on desktop.
// Run after npm run build. Pass viewpoint file names to refresh just those views.
import { mkdirSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { places } from '../src/places.js'
import { serveSite } from '../tests/explore.js'

const names = process.argv.slice(2)
const map = names[0] === '--map'
const views = !map && names.length ? places.filter(p => names.includes(p.file)) : places
if (!views.length) throw Error('No matching viewpoints')
const source = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    import { OrthographicCamera } from 'three'
    import { CityRenderer } from './src/render.js'
    const city = new CityRenderer(document.querySelector('canvas'), {
      mobile: false, asset: file => './assets/' + file + '.webp',
    })
    city.resize()
    window.loaded = city.ready
    window.capture = pose => {
      if (pose.map) {
        // Project metres east and south directly onto the tile, north up.
        const camera = new OrthographicCamera(-512, 512, 512, -512, 1, 1500)
        camera.up.set(0, 0, -1)
        camera.position.set(pose.x, 650, pose.z)
        camera.lookAt(pose.x, 0, pose.z)
        city.renderer.setDrawingBufferSize(1536, 1536, 1)
        city.uniforms.zoom.value = 1280
        city.updateShadow(pose.x, pose.z, 640)
        city.renderer.render(city.scene, camera)
      } else {
        city.draw(pose)
      }
      const canvas = city.renderer.domElement
      if (city.renderer.getContext().isContextLost()) throw Error('Graphics context lost')
      return canvas.toDataURL('image/jpeg', pose.map ? 0.84 : 0.75).split(',')[1]
    }` },
  bundle: true, write: false,
})
const args = process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : ['--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args })
async function render() {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } })
  page.on('pageerror', console.error)
  const url = await serveSite(page, process.cwd())
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }))
  await page.goto(url)
  await page.addScriptTag({ content: source.outputFiles[0].text })
  await page.evaluate(() => window.loaded.then(() => true))
  if (map) {
    mkdirSync('map-source', { recursive: true })
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 9; col++) {
        const pose = { map, x: col * 1024 - 4096, z: row * 1024 - 1536 }
        const pixels = await page.evaluate(p => window.capture(p), pose)
        writeFileSync('map-source/' + col + '-' + row + '.jpg', Buffer.from(pixels, 'base64'))
      }
    }
    return
  }
  mkdirSync('public/views', { recursive: true })
  let count = 0
  for (const pose of views) {
    const jpeg = Buffer.from(await page.evaluate(p => window.capture(p), pose), 'base64')
    if (jpeg.length < 8000) throw Error('Empty image for ' + pose.file)
    writeFileSync('public/views/' + pose.file + '.jpg', jpeg)
    if (++count % 25 === 0 || count === views.length) console.log(count, '/', views.length)
  }
}
try {
  await render()
} finally {
  await browser.close()
}
