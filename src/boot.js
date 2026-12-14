import { mobileQuality } from './profiles.js'

// This small classic script must run before the browser parses any 3D code.
if (!window.globalThis) window.globalThis = window
const $ = id => document.getElementById(id)
const selector = $('quality')
const fr = navigator.language.indexOf('fr') === 0
const labels = fr
  ? ['Automatique', '3D standard', '3D légère', '3D ultra légère', 'Carte 2D', 'Visite en images']
  : ['Automatic', 'Standard 3D', 'Light 3D', 'Ultra light 3D', '2D map', 'Image tour']
const modes = ['auto', 'standard', 'light', 'ultra', 'map', 'photos']
const standalone = !!window.localFiles
const phone = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(innerWidth, innerHeight) < 1024)
let graphics = !!(window.WebGL2RenderingContext && window.ResizeObserver && window.AbortController &&
  Array.prototype.at && window.HTMLDialogElement && HTMLDialogElement.prototype.showModal && Element.prototype.replaceChildren)
let map = !!window.CanvasRenderingContext2D
function available(name) {
  if (name === 'auto' || name === 'photos') return true
  if (name === 'map') return map
  return graphics && (!standalone || name === 'standard')
}
function read(key) {
  try { return localStorage.getItem('lille.' + key) } catch { return null }
}
function write(key, value) {
  try {
    if (value) localStorage.setItem('lille.' + key, value)
    else localStorage.removeItem('lille.' + key)
    return true
  } catch { return false }
}
const requested = new URLSearchParams(location.search).get('mode')
const choice = [requested, read('quality'), 'auto'].find(name => modes.includes(name) && available(name))
let mode = choice
let recovered = false
if (mode === 'auto') {
  const safe = read('safe')
  recovered = modes.indexOf(safe) > 0 && available(safe)
  mode = recovered ? safe :
    !graphics ? (map ? 'map' : 'photos') : !standalone ? mobileQuality(navigator).folder : 'standard'
}
// A hard termination may not fire webglcontextlost. Only count unfinished
// starts in this tab, and ignore normal navigation away from a loading page.
const pending = 'lille.starting'
function stopped() {
  try { sessionStorage.removeItem(pending) } catch {}
}
if (mode !== 'photos' && mode !== 'map') {
  try {
    if (sessionStorage.getItem(pending) === mode && !requested) {
      mode = map ? 'map' : 'photos'
      recovered = true
      write('quality', 'auto')
      write('safe', mode)
    } else sessionStorage.setItem(pending, mode)
  } catch {}
}
// Do not fetch the city bundle just to find out WebGL is blocked.
// Three reuses this same canvas and context.
if (mode !== 'map' && mode !== 'photos') {
  try {
    graphics = !!$('city').getContext('webgl2', {
      alpha: false, powerPreference: phone || mode !== 'standard' ? 'low-power' : 'high-performance',
    })
  } catch { graphics = false }
  if (!graphics) {
    stopped()
    mode = map ? 'map' : 'photos'
  }
}
if (mode === 'map') {
  try { map = !!$('city').getContext('2d') } catch { map = false }
  if (!map) mode = 'photos'
}
addEventListener('pagehide', stopped)
let navigating = false
function change(name, fallback = false) {
  if (navigating) return
  navigating = true
  stopped()
  const stored = write('quality', fallback ? 'auto' : name) && write('safe', fallback ? name : null)
  // Reloading releases the old renderer and its GPU allocations. Retain
  // the active tour stop even if the URL still names the start of the tour.
  const fragment = window.lilleDisplay.destination?.()
  if (fragment && !location.hash.startsWith('#report=')) {
    try { history.replaceState(null, '', '#' + fragment) } catch {}
  }
  const url = new URL(location.href)
  if (stored) url.searchParams.delete('mode')
  else url.searchParams.set('mode', name)
  if (url.href === location.href) location.reload()
  else location.replace(url.href)
}
const flat = mode === 'map' || mode === 'photos'
const limited = !flat && !standalone && (phone || mode !== 'standard')
const fallback = () => {
  if (mode === 'photos') {
    $('progress').hidden = false
    $('progress').textContent = fr ? 'Images indisponibles. Recharge la page.' : 'Images unavailable. Reload the page.'
    return
  }
  change(mode !== 'map' && map ? 'map' : 'photos', true)
}
window.lilleDisplay = { mode, limited, ready: stopped, fallback, change, automatic: choice === 'auto' }
document.body.dataset.mode = mode
selector.setAttribute('aria-label', fr ? 'Qualité d’affichage' : 'Display quality')
const short = fr ? ['Standard', 'Légère', 'Ultra', '2D', 'Images'] : ['Standard', 'Light', 'Ultra', '2D', 'Photos']
modes.forEach((name, i) => {
  const label = name === 'auto' && choice === name && !recovered ? 'Auto · ' + short[modes.indexOf(mode) - 1] : labels[i]
  const option = new Option(label, name)
  option.disabled = !available(name)
  selector.add(option)
})
selector.value = recovered || !available(choice) ? mode : choice
selector.onchange = () => change(selector.value)
selector.hidden = false
if (flat) $('progress').textContent = fr ? 'Chargement de Lille…' : 'Loading Lille…'
const script = document.createElement('script')
const name = flat ? 'flat' : 'main'
if (!flat) script.type = 'module'
// Catch even a syntax error in a downloaded bundle, before start() runs.
const failed = event => {
  if (!flat && event.filename && event.filename.includes('/main.js')) fallback()
}
addEventListener('error', failed)
script.onload = () => removeEventListener('error', failed)
script.onerror = fallback
if (standalone) script.textContent = $(name + 'Source').textContent
else script.src = './' + name + '.js'
document.body.appendChild(script)
