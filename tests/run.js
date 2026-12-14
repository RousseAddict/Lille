import './meshes.js'
import './navigation.js'
import './tour.js'
import './search.js'
import './addresses.js'
import { checkAddresses } from './addressBrowser.js'
import { checkReports } from './reportBrowser.js'
import { checkPhone } from './phone.js'
import { checkCompatibility } from './compatibility.js'
import { checkPanel } from './panel.js'
import { chromium } from 'playwright'
import { explore } from './explore.js'
// Streaming, report and mobile tests each replace global fetch.
await import('./reports.js')
await import('./mobile.js')
// Software WebGL on macOS can take longer than a whole tour shot per frame.
const args = process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : ['--enable-unsafe-swiftshader']
const browser = await chromium.launch({ args })
try {
  await checkAddresses(browser)
  await checkCompatibility(browser)
  await checkPhone(browser)
  for (const mode of ['standard', 'map', 'photos']) await checkPanel(browser, mode)
  await checkReports(browser)
  for (const standalone of [false, true]) {
    const page = await browser.newPage()
    console.log(await explore(page, process.cwd(), standalone))
    await page.close()
  }
} finally {
  await browser.close()
}
