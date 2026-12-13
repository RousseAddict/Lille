import { createElement, Orbit, Move, ZoomIn, MapPinned, Search, ChevronDown, Flag } from 'lucide'

export const compact = matchMedia('(pointer: coarse), (max-width: 720px), (max-width: 1024px) and (max-height: 540px)')
export const french = navigator.language.startsWith('fr')

function fillTouchGuide(guide) {
  const rows = [
    [Orbit, 'Orbit and tilt', 'Drag with one finger in 3D.', 'Tourner et incliner', 'Glisse un doigt en 3D.'],
    [Move, 'Move the map', 'Drag with two fingers, or one in 2D.', 'Déplacer la carte', 'Glisse deux doigts, ou un seul en 2D.'],
    [ZoomIn, 'Zoom', 'Spread two fingers to zoom in. Pinch to zoom out.', 'Zoomer', 'Écarte deux doigts pour agrandir la vue. Pince pour la réduire.'],
    [Search, 'Find a viewpoint', 'Tap the magnifying glass to search by name or area.', 'Trouver un lieu', 'Touche la loupe pour chercher un lieu ou un quartier.'],
    [ChevronDown, 'Browse and tour', 'Tap the place name to show or hide the thumbnails and tour.', 'Parcourir les vues', 'Touche le nom du lieu pour afficher ou masquer les miniatures et la visite.'],
    [MapPinned, 'Street names', 'Tap the map pin above the 2D or 3D button.', 'Afficher les rues', 'Touche le repère au-dessus du bouton 2D ou 3D.'],
    [Flag, 'Report an issue', 'Tap the flag, then the spot on the map.', 'Signaler un problème', 'Touche le drapeau, puis le lieu sur la carte.'],
  ]
  guide.lang = french ? 'fr' : 'en'
  for (const [icon, heading, text, headingFr, textFr] of rows) {
    const row = document.createElement('div')
    const label = document.createElement('strong')
    const hint = document.createElement('span')
    label.textContent = french ? headingFr : heading
    hint.textContent = french ? textFr : text
    row.append(createElement(icon, { 'aria-hidden': 'true' }), label, hint)
    guide.append(row)
  }
  const note = document.createElement('p')
  note.textContent = french
    ? 'Touche la carte pour faire réapparaître les commandes latérales. Touche Lille pour revenir à Grand’Place.'
    : 'Tap the map to bring back the side controls. Tap Lille to return to Grand’Place.'
  guide.append(note)
}

export function initGuide() {
  const $ = (id) => document.getElementById(id)
  fillTouchGuide($('touchGuide'))
  const help = french ? 'Aide tactile' : 'Touch controls'
  const touchDescription = french
    ? 'Lille en 3D. Glisse un doigt pour tourner, deux pour te déplacer. Pince pour zoomer.'
    : 'Lille in 3D. Drag one finger to orbit, two to pan. Pinch to zoom.'
  const desktopDescription = $('city').getAttribute('aria-label')
  const credits = [...document.querySelectorAll('#guide [data-fr]')].map((el) => [el, el.textContent])
  const shortcuts = ['report', 'help', 'compass', 'names', 'top', 'reset', 'allPlaces']
    .map((id) => [$(id), $(id).title])
  $('more').setAttribute('aria-label', french ? 'Plus d’options' : 'More options')
  $('resetOption').querySelector('span').textContent = french ? 'Recentrer la vue' : 'Reset view'
  $('help').querySelector('span').textContent = help

  return () => {
    const touch = compact.matches
    const fr = touch && french
    $('options').lang = $('guide').lang = $('city').lang = fr ? 'fr' : 'en'
    $('desktopGuide').hidden = touch
    $('touchGuide').hidden = !touch
    $('help').setAttribute('aria-label', touch ? help : 'Controls and credits')
    $('guide-title').textContent = touch ? help : 'Explore Lille'
    $('close').setAttribute('aria-label', fr ? 'Fermer' : 'Close')
    $('city').setAttribute('aria-label', touch ? touchDescription : desktopDescription)
    for (const [el, text] of credits) el.textContent = fr ? el.dataset.fr : text
    for (const [el, title] of shortcuts) el.title = touch ? el.getAttribute('aria-label') : title
  }
}
