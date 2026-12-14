import { createElement, Compass, Orbit, Move, ZoomIn, Scan, MapPinned, Search, ChevronDown, ChevronsUpDown, Flag } from 'lucide'

export const compact = matchMedia('(pointer: coarse), (max-width: 720px), (max-width: 1024px) and (max-height: 540px)')
export const french = navigator.language.startsWith('fr')

function fillTouchGuide(guide) {
  const rows = [
    [Move, 'Move the map', 'Drag one finger in 2D or 3D.', 'Déplacer la carte', 'Glisse un doigt en 2D comme en 3D.'],
    [ZoomIn, 'Zoom', 'Pinch or spread two fingers around a detail.', 'Zoomer', 'Pince ou écarte deux doigts autour du détail à voir.'],
    [ChevronsUpDown, 'Camera tilt', 'Drag the angle up toward the horizon or down for a view from above. Tap an arrow for a 10° step.', 'Incliner la vue', 'Glisse sur les degrés vers le haut pour voir l’horizon ou vers le bas pour voir la ville du dessus. Touche une flèche pour changer l’angle de 10°.'],
    [Orbit, 'Rotate and tilt', 'Twist two fingers to rotate. Slide both up or down to tilt.', 'Tourner et incliner', 'Fais pivoter deux doigts pour tourner. Glisse-les ensemble vers le haut ou le bas pour incliner la vue.'],
    [Scan, 'Explore a building', 'Double-tap a façade, then drag the compass to orbit around it.', 'Explorer un bâtiment', 'Touche deux fois une façade, puis fais glisser la boussole pour tourner autour.'],
    [Compass, 'Compass', 'Drag sideways to rotate or vertically to tilt. Tap for north, twice for a 3D view facing north.', 'Boussole', 'Glisse de côté pour tourner, de haut en bas pour incliner. Touche une fois pour le nord, deux fois pour la vue 3D orientée au nord.'],
    [Search, 'Find a place', 'Tap the magnifying glass to find a place, street or address.', 'Trouver un lieu', 'Touche la loupe pour chercher un lieu, une rue ou une adresse.'],
    [ChevronDown, 'Browse and tour', 'Tap the gold button to play or pause the tour. Tap the place name to show or hide the thumbnails.', 'Parcourir les vues', 'Touche le bouton doré pour lancer la visite ou la mettre en pause. Touche le nom du lieu pour afficher ou masquer les miniatures.'],
    [MapPinned, 'Street names', 'Tap the map pin near the 2D or 3D button.', 'Afficher les rues', 'Touche le repère près du bouton 2D ou 3D.'],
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
    ? 'Lille en 3D. Glisse un doigt pour te déplacer. À deux doigts, pince pour zoomer, pivote pour tourner ou glisse verticalement pour incliner.'
    : 'Lille in 3D. Drag one finger to move. With two fingers, pinch to zoom, twist to rotate or slide vertically to tilt.'
  const desktopDescription = $('city').getAttribute('aria-label')
  const credits = [...document.querySelectorAll('#guide [data-fr]')].map((el) => [el, el.textContent])
  const shortcuts = ['report', 'help', 'compass', 'names', 'top', 'reset', 'allPlaces']
    .map((id) => [$(id), $(id).title])
  $('more').setAttribute('aria-label', french ? 'Plus d’options' : 'More options')
  $('resetOption').querySelector('span').textContent = french ? 'Recentrer la vue' : 'Reset view'
  $('help').querySelector('span').textContent = help
  $('tilt').setAttribute('aria-label', french ? 'Inclinaison de la vue' : 'Camera tilt')
  $('tiltUp').title = french ? 'Incliner vers l’horizon' : 'Tilt toward the horizon'
  $('tiltDown').title = french ? 'Incliner vers le sol' : 'Tilt toward overhead'
  for (const id of ['tiltUp', 'tiltDown']) $(id).setAttribute('aria-label', $(id).title)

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
    $('compass').setAttribute('aria-label', fr ? 'Orienter la carte vers le nord' : 'Face north')
    $('prev').querySelector('span').textContent = fr ? 'Précédent' : 'Previous'
    $('next').querySelector('span').textContent = fr ? 'Suivant' : 'Next'
    $('prev').setAttribute('aria-label', fr ? 'Précédent' : 'Previous view')
    $('next').setAttribute('aria-label', fr ? 'Suivant' : 'Next view')
    for (const [el, text] of credits) el.textContent = fr ? el.dataset.fr : text
    for (const [el, title] of shortcuts) el.title = touch ? el.getAttribute('aria-label') : title
  }
}
