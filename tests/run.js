import './meshes.js'
import { chromium } from 'playwright'
import { explore } from './explore.js'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  for (const standalone of [false, true]) {
    const page = await browser.newPage()
    console.log(await explore(page, process.cwd(), standalone))
    await page.close()
  }
} finally {
  await browser.close()
}
