import { clamp, wrap, nearLimit, farLimit, overhead, moveMap, pair, isTilt, orbit, movePair, glide } from './navigation.js'
import { reportControls } from './report.js'
import { coordinates, readScene } from './reportData.js'
import { streetNames } from './streetNames.js'
import { compact, initGuide, french } from './touch.js'
import {
  createElement,
  Ellipsis,
  Flag,
  ChevronDown,
  CircleQuestionMark,
  LayoutGrid,
  MapPinned,
  Maximize,
  Minimize,
  Plus,
  Minus,
  RotateCcw,
  MapPin,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  Orbit,
  Move,
  ZoomIn,
  Scan,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Check,
  Search,
} from 'lucide'
import { CityRenderer, lights } from './render.js'
import { places } from './places.js'
import { searchViewpoints } from './viewpointSearch.js'

const $ = (id) => document.getElementById(id)
const canvas = $('city')
const icons = {
  Ellipsis,
  Flag,
  ChevronDown,
  CircleHelp: CircleQuestionMark,
  LayoutGrid,
  MapPinned,
  Maximize,
  Plus,
  Minus,
  RotateCcw,
  MapPin,
  Play,
  ChevronLeft,
  ChevronRight,
  X,
  Orbit,
  Move,
  ZoomIn,
  Scan,
  Search,
}
const icon = (definition) => createElement(definition, { 'aria-hidden': 'true' })
const mobile = !globalThis.localFiles && (
  matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(innerWidth, innerHeight) < 1024)
)
const asset = (file) => globalThis.localFiles?.[file] ?? (mobile ? './mobile/' : './assets/') + file + '.webp'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const rad = Math.PI / 180

$('poster').src = asset('poster')
document.querySelectorAll('[data-icon]').forEach((el) => el.replaceWith(icon(icons[el.dataset.icon])))
let city,
  ready = false,
  dirty = false
const linkedPlace = () =>
  Math.max(
    0,
    places.findIndex((place) => place.file === location.hash.slice(1)),
  )
let active = linkedPlace(),
  light = 2,
  flying,
  tour,
  paused,
  moved = false
const poseFields = ['x', 'z', 'd', 'pitch', 'angle', 'y']
const isOverhead = () => pose.pitch > 89 * rad
function view(i) {
  const p = { ...places[i] }
  const aspect = innerWidth / innerHeight
  if (aspect < 1.25) {
    const adjustment = clamp((1.25 - aspect) / 0.82, 0, 1)
    if (p.portrait) {
      const blend = clamp((1 / aspect - 0.8) / 1.37, 0, 1)
      for (const k of poseFields) p[k] += (p.portrait[k] - p[k]) * blend
      if (aspect < 0.46) p.d *= Math.min(1.2, 0.46 / aspect)
    } else p.d *= 1 + adjustment * (p.file === 'citadelle' ? 0.98 : i === 0 ? 0.39 : 0.49)
    if (i === 0) {
      p.x += adjustment * 14
      p.z -= adjustment * 3
      p.y -= adjustment * 2
      p.pitch += adjustment * 0.065
    }
  }
  return p
}
const drawNames = streetNames($('streetNames'), $('names'), requestDraw)
const pose = view(active)
const reports = reportControls({
  canvas, pose, mobile, takeControl, requestDraw,
  pick: (x, y) => ready ? city.pick(x, y) : null,
  lighting: () => light,
  restore: scene => {
    clearTimeout(linkTimer)
    takeControl()
    Object.assign(pose, scene.pose)
    select(active, true)
    chooseLight(scene.light)
    requestDraw()
  },
})

function requestDraw() {
  if (!dirty) {
    dirty = true
    requestAnimationFrame(frame)
  }
}
let lastFrame = -Infinity
function frame(now) {
  dirty = false
  if (!ready) return
  // Coalesce high-frequency touch events on 60 and 120 Hz displays.
  if (mobile && now - lastFrame < 32) {
    requestDraw()
    return
  }
  lastFrame = now
  if (gesture?.pending) applyPair()
  if (flying) {
    const { from, to, time, duration, arc } = flying
    const t = clamp((now - time) / duration, 0, 1)
    const s = flying.glide ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t)
    for (const k of poseFields) pose[k] = from[k] + (to[k] - from[k]) * s
    pose.d += Math.sin(s * Math.PI) * arc
    if (t === 1) {
      pose.angle = flying.angle
      flying = null
    }
  }
  if (tour && !flying) {
    if (!tour.started) tour.started = now
    const t = clamp((now - tour.started) / 9200, 0, 1)
    if (!reduced.matches) {
      const progress = 0.5 - 0.5 * Math.cos(Math.PI * t)
      const origin = view(active)
      const motion = origin.motion || { angle: 0.49 }
      for (const [key, delta] of Object.entries(motion)) {
        pose[key] = (key === 'angle' ? tour.angle : origin[key]) + delta * progress
      }
    }
    if (t >= 1) {
      if (tour.left === 1) {
        stopTour()
        go(active)
      } else {
        tour.left--
        go((active + 1) % places.length, true)
      }
    }
  }
  pose.x = clamp(pose.x, -4490, 4010)
  pose.z = clamp(pose.z, -1850, 4040)
  pose.pitch = clamp(pose.pitch, -0.16, overhead)
  pose.d = clamp(pose.d, nearLimit, farLimit)
  if (moved && !tour && cards[active].getAttribute('aria-current') === 'true') {
    const mark = places[active]
    if (Math.hypot(pose.x - mark.x, pose.z - mark.z) > Math.max(85, mark.d * 0.38)) select(active, true)
  }
  city.draw(pose)
  drawNames(city, pose)
  reports.draw(city.camera)
  const [lat, lon] = coordinates(pose)
  $('coordinates').textContent = lat.toFixed(4) + '° N　' + lon.toFixed(4) + '° E'
  $('needle').style.transform = 'rotate(' + pose.angle + 'rad)'
  const top = isOverhead()
  $('top').textContent = top ? '3D' : '2D'
  const viewLabel = top ? 'Perspective view' : 'Overhead view'
  $('top').title = viewLabel + (compact.matches ? '' : ' (M)')
  $('top').setAttribute('aria-label', viewLabel)
  $('in').disabled = pose.d < nearLimit + 0.001
  $('out').disabled = pose.d >= farLimit - 0.001
  if (flying || tour) requestDraw()
}

function fly(target, duration = 850, arc = 0) {
  const to = { ...pose, ...target }
  const angle = to.angle
  to.angle = pose.angle + wrap(angle - pose.angle)
  flying = { from: { ...pose }, to, angle, duration: reduced.matches ? 1 : duration, time: performance.now(), arc }
  requestDraw()
}
const cards = places.map((place, i) => {
  const button = document.createElement('button')
  button.className = 'card'
  button.title = place.title
  const image = new Image()
  if (mobile) image.loading = 'lazy'
  image.alt = ''
  image.draggable = false
  image.src = asset(place.file)
  const text = document.createElement('span')
  text.textContent = place.label
  button.append(image, text)
  button.onclick = () => go(i)
  $('places').append(button)
  return button
})
const gallery = $('gallery')
const query = $('viewQuery')
const locations = $('locations')
const tiles = places.map((place, index) => {
  const view = document.createElement('button')
  const photo = cards[index].querySelector('img').cloneNode()
  view.append(photo, document.createTextNode(place.title))
  view.onclick = () => {
    gallery.close()
    go(index)
  }
  return view
})

function filterGallery() {
  const searching = !!query.value.trim()
  const results = searching ? searchViewpoints(query.value).map((i) => tiles[i]) : tiles
  const count = results.length
  locations.replaceChildren(...results)
  locations.scrollTop = 0
  $('clearQuery').hidden = !query.value
  $('enterHint').hidden = !searching || !count
  const unit = searching ? 'result' : 'viewpoint'
  $('resultCount').textContent = count ? count + ' ' + unit + (count === 1 ? '' : 's') : 'No viewpoints found'
  $('noResults').hidden = count > 0
}

// The on-screen keyboard can cover part of the layout viewport.
function fitGallery() {
  if (gallery.open && window.visualViewport)
    gallery.style.setProperty('--visible-height', window.visualViewport.height + 'px')
}
window.visualViewport?.addEventListener('resize', fitGallery)

function openGallery(search = false) {
  if (!gallery.open) {
    stopTour()
    query.value = ''
    filterGallery()
    gallery.showModal()
    fitGallery()
  }
  if (search) {
    query.focus()
    query.select()
  } else {
    tiles[active].focus()
    tiles[active].scrollIntoView({ block: 'nearest' })
  }
}
$('allPlaces').onclick = () => openGallery()
query.oninput = filterGallery
$('clearQuery').onclick = () => {
  query.value = ''
  filterGallery()
  query.focus()
}
gallery.addEventListener('keydown', (e) => {
  if (e.isComposing) return
  if (e.key === 'Escape' && query.value) {
    e.preventDefault()
    $('clearQuery').click()
  } else if (e.key === 'Enter' && e.target === query && query.value.trim()) {
    e.preventDefault()
    locations.firstElementChild?.click()
  }
})
$('dismiss').onclick = () => gallery.close()
function fadeEdges() {
  const nav = $('places')
  nav.classList.toggle('more-left', nav.scrollLeft > 3)
  nav.classList.toggle('more-right', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 3)
}
$('places').addEventListener('scroll', fadeEdges, { passive: true })
$('places').addEventListener(
  'wheel',
  (e) => {
    const nav = e.currentTarget
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || nav.scrollWidth <= nav.clientWidth) return
    e.preventDefault()
    nav.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 18 : 1)
  },
  { passive: false },
)
function centerCard(behavior) {
  const card = cards[active]
  const nav = $('places')
  if (nav.scrollWidth > nav.clientWidth) {
    nav.scrollTo({
      left: card.offsetLeft - (nav.clientWidth - card.clientWidth) / 2,
      behavior,
    })
  }
}
new ResizeObserver(() => {
  centerCard('instant')
  fadeEdges()
}).observe($('places'))

const toggleViews = $('toggleViews')
function expandViews(open) {
  $('viewPanel').classList.toggle('expanded', open)
  toggleViews.setAttribute('aria-expanded', String(open))
  toggleViews.setAttribute('aria-label', open ? 'Hide viewpoint controls' : 'Show viewpoint controls')
}
toggleViews.onclick = () => expandViews(toggleViews.getAttribute('aria-expanded') !== 'true')
let swipeStart
toggleViews.addEventListener('touchstart', (e) => {
  swipeStart = e.touches.length === 1 ? e.touches[0] : null
})
toggleViews.addEventListener('touchend', (e) => {
  if (!swipeStart) return
  const end = e.changedTouches[0]
  const dy = end.clientY - swipeStart.clientY
  if (Math.abs(dy) > 20 && Math.abs(dy) > Math.abs(end.clientX - swipeStart.clientX)) {
    if (e.cancelable) e.preventDefault()
    expandViews(dy < 0)
  }
})

function select(i, free = false) {
  active = i
  tiles.forEach((tile, j) => tile.setAttribute('aria-current', String(!free && i === j)))
  document.querySelector('h1').textContent = free ? 'Lille' : places[i].title
  cards.forEach((card, j) => card.setAttribute('aria-current', String(!free && i === j)))
  if (!free) centerCard(reduced.matches ? 'instant' : 'smooth')
}
// WebKit limits history writes. Keep navigation immediate and share the last view in a burst.
let linkTimer, lastLink = -Infinity
function updateLink(file) {
  clearTimeout(linkTimer)
  const hash = '#' + file
  if (!location.protocol.startsWith('http') || location.hash === hash) return
  function write() {
    history.replaceState(null, '', hash)
    lastLink = performance.now()
  }
  const delay = 150 - (performance.now() - lastLink)
  if (delay > 0) linkTimer = setTimeout(write, delay)
  else write()
}

function go(i, automatic = false) {
  reports.dismiss()
  if (!automatic) stopTour()
  i = (i + places.length) % places.length
  select(i)
  if (!automatic) updateLink(places[i].file)
  moved = false
  const p = view(i)
  const distance = Math.hypot(p.x - pose.x, p.z - pose.z)
  if (tour) {
    tour.started = 0
    tour.angle = p.angle
  }
  fly(p, (automatic ? 2200 : 1050) + Math.min(distance * 0.69, 1300), Math.min(distance * 0.53, 740))
}

function stopTour() {
  paused = null
  if (!tour) return
  tour = null
  flying = null
  $('tour').replaceChildren(icon(Play), 'Play tour')
  $('tour').setAttribute('aria-pressed', 'false')
}
function toggleTour() {
  reports.dismiss()
  if (tour) {
    const state = { tour, flying, time: performance.now() }
    stopTour()
    paused = state
    return
  }
  const resume = !!paused
  if (resume) {
    const delay = performance.now() - paused.time
    tour = paused.tour
    flying = paused.flying
    if (flying) flying.time += delay
    if (tour.started) tour.started += delay
    paused = null
  } else tour = { started: 0, left: places.length, angle: pose.angle }
  $('tour').replaceChildren(icon(Pause), 'Pause tour')
  $('tour').setAttribute('aria-pressed', 'true')
  if (!resume && (moved || flying || isOverhead() || cards[active].getAttribute('aria-current') !== 'true'))
    go(active, true)
  requestDraw()
}
function takeControl() {
  stopTour()
  moved = true
  flying = null
}
function zoom(by) {
  const d = clamp((flying?.zoom ? flying.to.d : pose.d) * by, nearLimit, farLimit)
  takeControl()
  fly({ d }, 255)
  flying.zoom = true
}
function viewport() {
  return { width: innerWidth, height: innerHeight, fov: city?.camera.fov ?? 42 }
}
function pan(dx, dy) {
  const centre = { x: innerWidth / 2, y: innerHeight / 2 }
  Object.assign(pose, moveMap(pose, centre, { x: centre.x + dx, y: centre.y + dy }, viewport()))
}
let previousPitch = 0.48
function toggleTop() {
  const top = isOverhead()
  takeControl()
  if (!top) previousPitch = pose.pitch
  fly({ pitch: top ? previousPitch : overhead }, 640)
}
function north() {
  takeControl()
  fly({ angle: 0 }, 460)
}
const compass = $('compass')
// Pointer taps are handled on release so dragging the compass never resets it.
compass.onclick = (e) => {
  if (e.detail === 0) north()
}
$('top').onclick = toggleTop
$('in').onclick = () => zoom(0.73)
$('out').onclick = () => zoom(1 / 0.73)
$('tour').onclick = toggleTour
$('prev').onclick = () => go(active - 1)
$('next').onclick = () => go(active + 1)
$('reset').onclick = () => go(active)
$('home').onclick = () => go(0)

const pointers = new Map()
const mapControls = document.querySelector('aside')
let restoreTimer, gesture, lastTap, trackpad
function showMapControls() {
  clearTimeout(restoreTimer)
  mapControls.inert = false
}
function cancelGesture() {
  pointers.clear()
  gesture = lastTap = trackpad = null
  if (flying?.glide) flying = null
  showMapControls()
}
window.addEventListener('blur', cancelGesture)

function tap(e) {
  const here = { x: e.clientX, y: e.clientY, time: e.timeStamp, target: e.currentTarget }
  const twice = lastTap && lastTap.target === here.target && here.time - lastTap.time < 330 &&
    Math.hypot(here.x - lastTap.x, here.y - lastTap.y) < 24
  lastTap = twice ? null : here
  if (here.target === compass) {
    if (twice) fly({ angle: 0, pitch: 0.48 }, 460)
    else north()
  } else if (twice && ready && !reports.active()) {
    const at = city.pick((here.x / innerWidth) * 2 - 1, 1 - (here.y / innerHeight) * 2)
    if (at) fly({ x: at.x, z: at.z, d: Math.max(nearLimit, pose.d * 0.6), y: Math.max(0.85, at.y) }, 660)
  }
}

function beginGesture(e) {
  if (pointers.size && (gesture.target !== e.currentTarget || e.currentTarget === compass)) return
  if (gesture?.pending) applyPair()
  trackpad = null
  if (e.pointerType === 'touch') {
    document.body.classList.remove('clear')
    clearTimeout(restoreTimer)
  } else showMapControls()
  e.currentTarget.setPointerCapture(e.pointerId)
  const point = { x: e.clientX, y: e.clientY }
  pointers.set(e.pointerId, point)
  takeControl()
  if (pointers.size === 1) {
    gesture = {
      target: e.currentTarget,
      orbit: e.currentTarget === compass || e.button !== 0 || e.shiftKey,
      velocity: { x: 0, z: 0, time: e.timeStamp },
      start: { ...pose },
      from: { ...point },
    }
  } else {
    lastTap = null
    gesture.multi = true
    gesture.start = { ...pose }
    gesture.from = pair(...pointers.values())
  }
}

// Merge pointer events from the same frame before deciding whether both
// fingers moved together. A stationary second finger still allows a pinch.
function applyPair() {
  const { start, from } = gesture
  const to = pair(...pointers.values())
  gesture.pending = false
  gesture.tilt ??= isTilt(from, to)
  const next = movePair(start, from, to, viewport(), gesture.tilt)
  if (next.angle !== start.angle) gesture.turned = true
  Object.assign(pose, next)
}

function moveGesture(e) {
  const point = pointers.get(e.pointerId)
  if (!point) return
  point.x = e.clientX
  point.y = e.clientY
  if (pointers.size > 2) return
  const { start, from, velocity } = gesture
  if (pointers.size === 2) {
    const to = pair(...pointers.values())
    const motion = Math.max(Math.hypot(to.x - from.x, to.y - from.y), Math.hypot(to.dx - from.dx, to.dy - from.dy))
    if (gesture.tilt === undefined && motion < 6) return
    gesture.pending = true
  } else {
    const dx = point.x - from.x
    const dy = point.y - from.y
    if (!gesture.drag && Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 6 : 3)) return
    if (gesture.orbit) {
      Object.assign(pose, orbit(start, dx, dy, viewport()))
      if (dx) gesture.turned = true
    } else {
      const next = moveMap(start, from, point, viewport())
      const dt = Math.max(8, e.timeStamp - velocity.time)
      const weight = Math.min(1, dt / 40)
      for (const k of ['x', 'z']) velocity[k] += weight * ((next[k] - pose[k]) / dt - velocity[k])
      velocity.time = e.timeStamp
      Object.assign(pose, next)
    }
  }
  lastTap = null
  gesture.drag = true
  if (e.pointerType === 'touch' && gesture.target === canvas) mapControls.inert = true
  requestDraw()
}

function endGesture(e) {
  if (!pointers.has(e.pointerId)) return
  if (e.type !== 'pointerup') return cancelGesture()
  if (gesture.pending) applyPair()
  pointers.delete(e.pointerId)
  if (pointers.size) {
    // Rebase when a finger lifts, without reusing the pinch as a tap or fling.
    const [p, q] = pointers.values()
    gesture.from = q ? pair(p, q) : { ...p }
    gesture.start = { ...pose }
    gesture.tilt = undefined
    return
  }
  const { drag, orbit, multi, turned, velocity } = gesture
  gesture = null
  if (mapControls.inert && drag) restoreTimer = setTimeout(showMapControls, 1500)
  else showMapControls()
  if (!drag && !multi && e.button === 0 && e.timeStamp - velocity.time < 400) tap(e)
  else if (turned && Math.abs(wrap(pose.angle)) < 4 * rad) fly({ angle: 0 }, 200)
  else if (drag && !orbit && !multi && !reduced.matches && !reports.active()) {
    const target = glide(pose, velocity, e.timeStamp)
    if (target) {
      fly(target, 300)
      flying.glide = true
    }
  }
}
for (const surface of [canvas, compass]) {
  surface.addEventListener('pointerdown', beginGesture)
  surface.addEventListener('pointermove', moveGesture)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(name, endGesture)
  surface.addEventListener('contextmenu', (e) => e.preventDefault())
}
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    if (pointers.size || trackpad) return
    takeControl()
    const point = { x: e.clientX, y: e.clientY }
    const factor = e.deltaMode ? 0.04 : e.ctrlKey ? 0.008 : 0.00145
    const zoom = Math.exp(clamp(e.deltaY * factor, -0.45, 0.45))
    Object.assign(pose, moveMap(pose, point, point, viewport(), zoom))
    requestDraw()
  },
  { passive: false },
)

// WebKit sends trackpad pinches and rotations as gesture events. Touch
// screens already have two captured pointers and must apply the motion once.
canvas.addEventListener('gesturestart', (e) => {
  e.preventDefault()
  if (pointers.size) return
  takeControl()
  trackpad = { start: { ...pose }, point: { x: e.clientX, y: e.clientY } }
})
canvas.addEventListener('gesturechange', (e) => {
  e.preventDefault()
  if (!trackpad) return
  const { start, point } = trackpad
  Object.assign(pose, moveMap(start, point, point, viewport(), 1 / e.scale, e.rotation * rad))
  requestDraw()
})
canvas.addEventListener('gestureend', () => {
  if (trackpad && trackpad.start.angle !== pose.angle && Math.abs(wrap(pose.angle)) < 4 * rad) fly({ angle: 0 }, 200)
  trackpad = null
})

const suns = [Sunrise, Sun, Sunset, Moon]
function chooseLight(i) {
  light = i
  $('time').textContent = lightName(i)
  $('sun').replaceChildren(icon(suns[i]))
  $('light').setAttribute('aria-label', (compact.matches && french ? 'Éclairage, ' : 'Lighting, ') + lightName(i))
  Array.from($('times').children).forEach((btn, j) => {
    btn.setAttribute('aria-pressed', String(i === j))
    btn.lastChild.style.visibility = i === j ? 'visible' : 'hidden'
  })
  if (city) {
    city.light(i)
    requestDraw()
  }
}
function lightingMenu(open) {
  $('times').hidden = !open
  $('light').setAttribute('aria-expanded', String(open))
}
function lightName(i) {
  return compact.matches && french ? ['Matin', 'Plein jour', 'Heure dorée', 'Heure bleue'][i] : lights[i].label
}
function setOptions(open) {
  lightingMenu(false)
  $('more').setAttribute('aria-expanded', String(open))
  $('options').hidden = compact.matches && !open
}
function closeOptions() {
  setOptions(false)
  if (compact.matches) $('more').focus()
}
$('more').onclick = () => setOptions($('options').hidden)
$('resetOption').onclick = () => {
  closeOptions()
  go(active)
}
lights.forEach((_, i) => {
  const option = document.createElement('button')
  const name = document.createElement('span')
  option.append(icon(suns[i]), name, icon(Check))
  option.onclick = () => {
    chooseLight(i)
    closeOptions()
    if (!compact.matches) $('light').focus()
  }
  $('times').append(option)
})
$('light').onclick = () => lightingMenu($('times').hidden)
for (const event of ['pointerdown', 'focusin']) {
  document.addEventListener(event, (e) => {
    if (!e.target.closest('#more, #options')) setOptions(false)
    else if (!compact.matches && !e.target.closest('.lighting')) lightingMenu(false)
  })
}
$('help').onclick = $('credit').onclick = () => {
  stopTour()
  if (!$('options').hidden) closeOptions()
  $('guide').showModal()
  $('guide').scrollTop = 0
}
$('close').onclick = () => $('guide').close()
for (const dialog of [$('guide'), gallery])
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  }
$('expand').hidden = !document.fullscreenEnabled
$('expand').onclick = async () => {
  closeOptions()
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    $('expand').hidden = true
  }
}
function updateFullscreen() {
  const full = !!document.fullscreenElement
  const label = compact.matches && french
    ? (full ? 'Quitter le plein écran' : 'Plein écran')
    : (full ? 'Exit fullscreen' : 'Fullscreen')
  $('expand').querySelector('svg').replaceWith(icon(full ? Minimize : Maximize))
  $('expand').querySelector('span').textContent = label
  $('expand').setAttribute('aria-label', label)
  $('expand').title = label + (compact.matches ? '' : ' (F)')
}
document.addEventListener('fullscreenchange', updateFullscreen)

const updateGuide = initGuide()
function updateControls() {
  document.body.classList.toggle('compact', compact.matches)
  setOptions(false)
  showMapControls()
  updateGuide()
  Array.from($('times').children).forEach((option, i) => {
    option.querySelector('span').textContent = lightName(i)
  })
  updateFullscreen()
  chooseLight(light)
}
compact.addEventListener('change', updateControls)
document.addEventListener('keydown', (e) => {
  showMapControls()
  if (e.isComposing || e.altKey || $('guide').open || $('reportDialog').open) return
  const key = e.key.toLowerCase()
  if (key === 'escape' && compact.matches && !$('options').hidden) {
    e.preventDefault()
    closeOptions()
    return
  }
  const modified = e.metaKey || e.ctrlKey
  const searchShortcut = modified ? key === 'k' && !e.shiftKey : key === '/' && e.target !== query
  if (searchShortcut) {
    e.preventDefault()
    openGallery(true)
    return
  }
  if (modified || gallery.open || e.defaultPrevented) return
  if (key === 'escape') document.body.classList.remove('clear')
  const action = {
    p: () => $('report').click(),
    v: () => document.body.classList.toggle('clear'),
    h: () => $('help').click(),
    g: () => $('allPlaces').click(),
    f: () => $('expand').click(),
    l: () => $('names').click(),
    m: toggleTop,
    n: north,
    r: () => go(active),
    home: () => go(0),
    '+': () => zoom(0.8),
    '=': () => zoom(0.8),
    '-': () => zoom(1.25),
    escape: () => {
      reports.dismiss()
      lightingMenu(false)
      stopTour()
    },
    arrowright: () => pan(-60, 0),
    arrowleft: () => pan(60, 0),
    arrowdown: () => pan(0, -60),
    arrowup: () => pan(0, 60),
    q: () => (pose.angle += 0.075),
    e: () => (pose.angle -= 0.075),
  }[key]
  if (!action) return
  e.preventDefault()
  if (key.startsWith('arrow') || key === 'q' || key === 'e') {
    takeControl()
    requestDraw()
  }
  action()
})
window.addEventListener('resize', () => {
  if (!city) return
  if (!moved && !tour && !paused && !flying) Object.assign(pose, view(active))
  city.resize()
  requestDraw()
})
function openScene() {
  const scene = readScene(location.hash)
  if (scene) reports.open(scene)
  else {
    go(linkedPlace())
    if (location.hash.startsWith('#report=')) reports.invalid()
  }
}
window.addEventListener('hashchange', openScene)
select(active)
updateControls()
if (location.hash.startsWith('#report=')) openScene()
try {
  city = new CityRenderer(canvas, { mobile, asset, pose, requestDraw })
  city.resize()
  let loaded = false
  function show() {
    if (!loaded || city.renderer.getContext().isContextLost()) return
    ready = true
    $('report').disabled = false
    frame(performance.now())
    $('poster').hidden = true
    $('progress').hidden = true
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    stopTour()
    cancelGesture()
    $('report').disabled = true
    ready = false
    city.releaseContext()
    $('poster').hidden = false
    $('progress').hidden = false
    $('progress').textContent = 'Restoring the 3D view…'
  })
  canvas.addEventListener('webglcontextrestored', () => {
    if (city.districtMap) city.captureDistrict()
    show()
  })
  await city.ready
  loaded = true
  show()
} catch (err) {
  console.error(err)
  canvas.hidden = true
  $('progress').classList.add('error')
  $('progress').textContent =
    '3D could not start. Reload in a browser with WebGL 2 and hardware acceleration enabled.'
  document.querySelectorAll('button:not(#help,#more,#credit,#close)').forEach((el) => (el.disabled = true))
}
