import {
  createElement, Ellipsis, ChevronDown, CircleQuestionMark, Link, MapPinned, Plus, Minus,
  RotateCcw, MapPin, Play, Pause, ChevronLeft, ChevronRight, X, Search,
} from 'lucide'
import { places } from './places.js'
import { coordinates } from './reportData.js'
import { destinationControls, getAddresses } from './destination.js'
import { addressFragment } from './addressSearch.js'
import { searchViewpoints } from './viewpointSearch.js'
import { cityMap } from './map.js'

const display = window.lilleDisplay
const photos = display.mode === 'photos'
const offline = window.localFiles
const $ = id => document.getElementById(id)
const french = navigator.language.startsWith('fr')
const t = (en, fr) => french ? fr : en
const compact = matchMedia('(pointer: coarse), (max-width: 720px), (max-width: 1024px) and (max-height: 540px)')
const icons = {
  Ellipsis, ChevronDown, CircleHelp: CircleQuestionMark, Link, MapPinned, Plus, Minus,
  RotateCcw, MapPin, Play, ChevronLeft, ChevronRight, X, Search,
}
const icon = shape => createElement(shape, { 'aria-hidden': 'true' })
const gallery = $('gallery'), query = $('viewQuery'), results = $('locations')
const heading = document.querySelector('h1'), panel = $('viewPanel'), nav = $('places')
const canvas = $('city'), poster = $('poster')
const destination = destinationControls(() => go(active))
display.destination = () => destination.current ? addressFragment(destination.current) : places[active].file
let active = 0, timer, map, addresses, loading, selected, imageId = 0
document.body.classList.add('flat')
for (const el of document.querySelectorAll('[data-icon]')) {
  const shape = icons[el.dataset.icon]
  if (shape) el.replaceWith(icon(shape))
}
for (const id of ['report', 'compass', 'top', 'tilt', 'expand', 'desktopGuide']) $(id).hidden = true
document.querySelector('.lighting').hidden = true
$('mapTools').hidden = photos
canvas.hidden = photos
poster.hidden = !photos
canvas.setAttribute('aria-label', t('2D map of Lille', 'Carte 2D de Lille'))
$('more').setAttribute('aria-label', t('More options', 'Plus d’options'))
$('resetOption').querySelector('span').textContent = t('Reset view', 'Recentrer la vue')
$('help').querySelector('span').textContent = t('Controls and credits', 'Aide et crédits')
$('touchGuide').hidden = false
$('touchGuide').textContent = photos
  ? t('Swipe to browse views, or press Play for the image tour. Addresses show the nearest viewpoint.',
    'Balaye pour changer de vue ou lance la visite en images. Une adresse affiche la vue la plus proche.')
  : t('Drag to pan. Pinch or scroll to zoom. Select the map pin for street names.',
    'Glisse pour déplacer la carte. Pince pour zoomer. Touche le repère pour afficher les noms des rues.')
if (french) {
  for (const node of document.querySelectorAll('[data-fr]')) node.textContent = node.dataset.fr
  query.placeholder = 'Lieu, rue ou adresse'
  $('prev').querySelector('span').textContent = 'Précédent'
  $('next').querySelector('span').textContent = 'Suivant'
}

function play(on) {
  clearInterval(timer)
  timer = on ? setInterval(() => { if (!document.hidden) select(active + 1) }, 6000) : null
  const label = on ? t('Pause tour', 'Mettre la visite en pause') : t('Play tour', 'Lancer la visite')
  $('tour').querySelector('svg').replaceWith(icon(on ? Pause : Play))
  $('tour').querySelector('span').textContent = label
  $('tour').setAttribute('aria-label', label)
  $('tour').setAttribute('aria-pressed', String(on))
}
function stop() {
  if (timer) play(false)
}
function options(open) {
  $('options').hidden = compact.matches && !open
  $('more').setAttribute('aria-expanded', String(open))
}
function expand(open) {
  panel.classList.toggle('expanded', open)
  $('toggleViews').setAttribute('aria-expanded', String(open))
  $('toggleViews').setAttribute('aria-label', open ? t('Hide views', 'Masquer les vues') : t('Show views', 'Afficher les vues'))
  centre()
  map?.resize()
}
function layout() {
  document.documentElement.style.setProperty('--screen', innerHeight + 'px')
  document.body.classList.toggle('compact', compact.matches)
  options(false)
  expand(panel.classList.contains('expanded'))
}
function dialog(el, show) {
  if (el.showModal) {
    if (show) el.showModal()
    else el.close()
  } else if (show) el.setAttribute('open', '')
  else el.removeAttribute('open')
}

// Assign thumbnail URLs only near a visible strip or gallery. Older browsers
// ignore loading="lazy" and would otherwise download all 390 images on open.
function thumbnails(container) {
  const bounds = container.getBoundingClientRect()
  if (!bounds.width) return
  for (const img of container.querySelectorAll('img[data-file]')) {
    const r = img.getBoundingClientRect()
    if (r.right < bounds.left - 180 || r.left > bounds.right + 180 ||
        r.bottom < bounds.top - 140 || r.top > bounds.bottom + 140) continue
    const file = img.dataset.file
    img.src = offline ? offline.thumbs[file] : './thumb/' + file + '.jpg'
    img.removeAttribute('data-file')
  }
}
function card(i, strip) {
  const place = places[i], button = document.createElement('button'), img = new Image()
  img.alt = ''
  img.draggable = false
  img.dataset.file = place.file
  const name = document.createElement('span')
  name.textContent = strip ? place.label : place.title
  button.title = place.title
  if (strip) button.className = 'card'
  button.append(img, name)
  button.onclick = () => {
    if (!strip) dialog(gallery, false)
    go(i)
  }
  return button
}
const cards = places.map((_, i) => card(i, true))
nav.append(...cards)
function centre() {
  const card = cards[active]
  const count = Number(getComputedStyle(card).getPropertyValue('--count')) || 1
  nav.scrollLeft = cards[Math.max(0, active - Math.floor(count / 2))].offsetLeft - cards[0].offsetLeft
  thumbnails(nav)
}
for (const el of [nav, results]) el.onscroll = () => thumbnails(el)

function photo(place, hit) {
  const id = ++imageId
  const image = new Image()
  image.onload = () => {
    if (imageId !== id) return
    poster.src = image.src
    poster.alt = place.title
    $('progress').hidden = true
    poster.style.opacity = '1'
  }
  image.onerror = () => {
    if (imageId !== id) return
    if (offline && image.src !== offline.thumbs[place.file]) image.src = offline.thumbs[place.file]
    else {
      poster.removeAttribute('src')
      $('progress').hidden = false
      $('progress').textContent = t('Image unavailable', 'Image indisponible')
    }
  }
  poster.style.opacity = '0.45'
  image.src = offline ? offline[place.file] : './views/' + place.file + '.jpg'
  $('coordinates').textContent = coordinates(place).map(n => n.toFixed(5)).join(' · ')
  $('photoLabel').textContent = hit ? t('Nearest view · ', 'Vue la plus proche · ') + place.title : ''
  $('photoLabel').hidden = !hit
}
function select(i, hit, link = true) {
  active = (i + places.length) % places.length
  const place = places[active]
  destination.show(hit)
  heading.textContent = hit ? hit.title : place.title
  heading.classList.toggle('long', heading.textContent.length > 20 || /\S{14}/.test(heading.textContent))
  if (selected) selected.removeAttribute('aria-current')
  selected = cards[active]
  selected.setAttribute('aria-current', 'true')
  centre()
  if (photos) photo(place, hit)
  else {
    map.resize()
    map.focus(hit || place)
  }
  if (link && location.protocol.startsWith('http')) history.replaceState(null, '', '#' + (hit ? addressFragment(hit) : place.file))
}
function go(i) {
  stop()
  select(i)
}
function address(hit) {
  stop()
  expand(false)
  let nearest = 0, best = Infinity
  places.forEach((p, i) => {
    const distance = Math.hypot(p.x - hit.x, p.z - hit.z)
    if (distance < best) { nearest = i; best = distance }
  })
  select(nearest, hit)
}
async function openLink() {
  const hash = location.hash
  stop()
  if (hash.startsWith('#address=')) {
    addresses = await getAddresses()
    if (hash !== location.hash) return
    const hit = addresses?.resolve(hash)
    if (hit) return address(hit)
    select(0, null, false)
    return search()
  }
  select(Math.max(0, places.findIndex(p => p.file === hash.slice(1))), null, false)
}
function filter() {
  const text = query.value.trim()
  const views = searchViewpoints(text).map(i => card(i, false))
  const hits = addresses && text ? addresses.search(text) : []
  const links = hits.map(hit => {
    const button = document.createElement('button')
    button.className = 'addressResult'
    const name = document.createElement('span')
    const detail = document.createElement('small')
    detail.textContent = hit.locality
    name.append(hit.title, detail)
    button.append(icon(MapPin), name)
    button.onclick = () => { dialog(gallery, false); address(hit) }
    return button
  })
  const first = hits.length && (hits[0].number || /^(rue|place|avenue|bd|boulevard) /i.test(text))
  results.textContent = ''
  results.append(...(first ? links.concat(views) : views.concat(links)))
  results.scrollTop = 0
  $('clearQuery').hidden = !text
  $('noResults').hidden = !!results.childElementCount || !!loading
  $('resultCount').textContent = results.childElementCount + (text ? t(' results', ' résultats') : t(' viewpoints', ' vues')) +
    (text && !addresses ? loading ? t(' · Loading addresses…', ' · Recherche en cours…') : t(' · Addresses unavailable', ' · Adresses indisponibles') : '')
  thumbnails(results)
}
async function search() {
  stop()
  query.value = ''
  dialog(gallery, true)
  query.focus()
  loading = getAddresses()
  filter()
  addresses = await loading
  loading = null
  if (gallery.hasAttribute('open')) filter()
}
$('clearQuery').onclick = () => { query.value = ''; query.focus(); filter() }
query.oninput = filter
query.onkeydown = async e => {
  if (e.key !== 'Enter' || !query.value.trim()) return
  e.preventDefault()
  if (loading) await loading
  if (gallery.hasAttribute('open')) results.firstElementChild?.click()
}
$('allPlaces').onclick = search
$('dismiss').onclick = () => dialog(gallery, false)
$('credit').onclick = $('help').onclick = () => { stop(); options(false); dialog($('guide'), true) }
$('close').onclick = () => dialog($('guide'), false)
$('home').onclick = () => go(0)
$('reset').onclick = $('resetOption').onclick = () => { options(false); select(active, destination.current) }
$('prev').onclick = () => go(active - 1)
$('next').onclick = () => go(active + 1)
$('tour').onclick = () => { if (destination.current) go(active); play(!timer) }
$('toggleViews').onclick = () => expand(!panel.classList.contains('expanded'))
let startY
$('toggleViews').ontouchstart = e => { startY = e.touches[0].clientY }
$('toggleViews').ontouchend = e => {
  const dy = e.changedTouches[0].clientY - startY
  if (Math.abs(dy) < 24) return
  if (e.cancelable) e.preventDefault()
  expand(dy < 0)
}
$('more').onclick = () => options($('options').hidden)
document.addEventListener('click', e => { if (!e.target.closest('#more, #options')) options(false) })
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    options(false)
    for (const el of [gallery, $('guide')]) if (el.hasAttribute('open')) dialog(el, false)
  }
  if (gallery.hasAttribute('open') || $('guide').hasAttribute('open') || e.target === $('quality')) return
  if (e.key === '/' || e.key === 'g') { e.preventDefault(); search() }
  if (e.key === 'ArrowLeft') go(active - 1)
  if (e.key === 'ArrowRight') go(active + 1)
  if (!photos && e.key === '+') $('in').click()
  if (!photos && e.key === '-') $('out').click()
  if (!photos && e.key === 'l') $('names').click()
})
function start() {
  if (!photos) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return display.fallback()
    map = cityMap(canvas, ctx, stop)
  } else {
    const label = document.createElement('span')
    label.id = 'photoLabel'
    label.hidden = true
    $('addressInfo').insertAdjacentElement('afterend', label)
    let startX
    poster.ontouchstart = e => { startX = e.touches[0].clientX }
    poster.ontouchend = e => {
      const dx = e.changedTouches[0].clientX - startX
      if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1))
    }
  }
  play(false)
  layout()
  addEventListener('resize', layout)
  addEventListener('hashchange', openLink)
  openLink().catch(display.fallback)
  display.ready()
}
start()
