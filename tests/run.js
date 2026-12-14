import './meshes.js'
import './navigation.js'
import './tour.js'
import './search.js'
import './reports.js'
import { checkReports } from './reportBrowser.js'
import { checkPhone } from './phone.js'
import { chromium } from 'playwright'
import { explore } from './explore.js'
await import('./mobile.js')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  await checkPhone(browser)
  await checkReports(browser)
  for (const standalone of [false, true]) {
    const page = await browser.newPage()
    console.log(await explore(page, process.cwd(), standalone))
    await page.close()
  }
} finally {
  await browser.close()
}
