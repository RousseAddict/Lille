import { Vector3 } from 'three'
import { nearestStreet } from './streetNames.js'
import {
  categories,
  coordinates,
  inCity,
  issue,
  reportLink,
  repository,
  site,
  validReport,
} from './reportData.js'

const endpoint = 'https://lille-reports.ntechcorporation.workers.dev/reports'
const issues = 'https://github.com/' + repository + '/issues'
const $ = (id) => document.getElementById(id)
const french = navigator.language.startsWith('fr')
const t = (en, fr) => (french ? fr : en)
const instruction = t('Tap the spot to improve', 'Touche le point à améliorer')

export function reportControls({ canvas, pose, mobile, takeControl, requestDraw, pick, lighting, restore }) {
  const flag = $('report'),
    pin = $('reportPin'),
    bar = $('reportBar')
  const dialog = $('reportDialog'),
    form = $('reportForm'),
    category = $('reportCategory')
  const comment = $('reportComment'),
    send = $('reportSend'),
    status = $('reportStatus')
  const link = $('reportLink'),
    center = $('reportCenter'),
    hint = $('reportHint')
  const projection = new Vector3()
  const pointers = new Set()
  let mode,
    tap,
    point,
    draft,
    sending = false,
    locate = false

  window.visualViewport?.addEventListener('resize', () => {
    dialog.style.setProperty('--reportHeight', Math.max(150, window.visualViewport.height - 24) + 'px')
  })
  if (french) {
    bar.lang = dialog.lang = 'fr'
    flag.querySelector('span').textContent = 'Signaler'
    flag.title = 'Signaler un problème (P)'
    flag.setAttribute('aria-label', 'Signaler un problème')
    $('reportCancel').setAttribute('aria-label', 'Fermer')
    $('reportClose').setAttribute('aria-label', 'Fermer')
    $('reportTitle').textContent = 'Signaler un problème'
    $('reportMove').textContent = 'Déplacer'
    category.labels[0].textContent = 'Catégorie'
    comment.labels[0].textContent = 'Que faut-il améliorer ?'
    comment.placeholder = 'Par exemple, il manque un étage à cet immeuble.'
    $('reportNotice').textContent =
      'Le commentaire, le repère et un lien vers cette vue seront publics sur GitHub. Évite les renseignements personnels.'
    $('copyReport').textContent = 'Copier le signalement'
    $('reportPreview').textContent = 'Revoir le point'
    send.textContent = 'Publier sur GitHub'
  }
  const labels = [
    'Bâtiment ou façade',
    'Rue ou espace public',
    'Détail manquant',
    'Problème d’affichage',
    'Autre amélioration',
  ]
  Object.entries(categories).forEach(([id, label], i) => category.add(new Option(t(label, labels[i]), id)))

  function setMode(next) {
    tap = null
    mode = next
    bar.hidden = !mode
    flag.setAttribute('aria-pressed', String(!!mode))
    document.body.classList.toggle('reporting', !!mode)
    $('reportTarget').hidden = mode !== 'pick'
    center.hidden = mode === 'invalid'
    center.textContent = mode === 'pick' ? t('Pin center', 'Placer au centre') : t('Center', 'Centrer')
    pin.hidden = !point
    requestDraw()
  }
  function dismiss() {
    if (!mode || sending) return
    const linked = mode === 'view' || mode === 'invalid'
    point = null
    locate = false
    if (dialog.open) dialog.close()
    setMode(null)
    if (linked && location.hash.startsWith('#report=') && location.protocol.startsWith('http')) {
      history.replaceState(null, '', location.pathname + location.search)
    }
  }
  function start() {
    takeControl()
    document.body.classList.remove('clear')
    point = null
    hint.textContent = instruction
    setMode('pick')
    canvas.focus({ preventScroll: true })
  }
  flag.onclick = () => {
    if (mode) return dismiss()
    form.reset()
    start()
  }
  $('reportCancel').onclick = dismiss
  $('reportClose').onclick = dismiss
  dialog.oncancel = (e) => {
    e.preventDefault()
    dismiss()
  }
  $('reportMove').onclick = () => {
    dialog.close()
    start()
  }

  function place(x, y) {
    if (mode !== 'pick') return
    takeControl()
    const at = pick(x, y)
    if (!inCity(at)) {
      hint.textContent = t('Choose a visible street or building', 'Choisis une rue ou un bâtiment visible')
      return
    }
    point = { x: at.x, y: at.y, z: at.z }
    const angle = Math.atan2(Math.sin(pose.angle), Math.cos(pose.angle))
    const street = nearestStreet(point)
    draft = {
      point,
      street,
      mobile,
      light: lighting(),
      revision: globalThis.lilleRevision || 'local',
      pose: { x: pose.x, y: pose.y, z: pose.z, d: pose.d, pitch: pose.pitch, angle },
    }
    $('reportStreet').textContent = street || 'Lille'
    $('reportCoords').textContent =
      coordinates(point)
        .map((n) => n.toFixed(6))
        .join(', ') +
      ' · ' +
      at.y.toFixed(1) +
      ' m'
    $('reportPreview').href = reportLink(draft)
    form.hidden = false
    status.textContent = ''
    link.hidden = $('reportText').hidden = true
    $('reportMove').hidden = false
    setMode('edit')
    bar.hidden = true
    dialog.showModal()
    dialog.scrollTop = 0
  }
  $('reportPreview').onclick = (event) => {
    event.preventDefault()
    dialog.close()
    hint.textContent = draft.street || t('Selected point', 'Point choisi')
    setMode('preview')
    center.textContent = t('Back to report', 'Reprendre')
    center.focus({ preventScroll: true })
  }
  center.onclick = () => {
    if (mode === 'pick') place(0, 0)
    else if (mode === 'view') focusPoint()
    else if (mode === 'preview') {
      restore(draft)
      setMode('edit')
      bar.hidden = true
      dialog.showModal()
    }
  }
  function focusPoint() {
    takeControl()
    Object.assign(pose, point)
    pose.d = Math.min(180, pose.d)
    requestDraw()
  }
  canvas.addEventListener('pointerdown', (e) => {
    pointers.add(e.pointerId)
    tap =
      mode === 'pick' && pointers.size === 1 && e.button === 0 && !e.shiftKey
        ? { id: e.pointerId, x: e.clientX, y: e.clientY }
        : null
  })
  const moved = (e) => Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 6
  canvas.addEventListener('pointermove', (e) => {
    if (tap && moved(e)) tap = null
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, (e) => {
      pointers.delete(e.pointerId)
      if (tap?.id !== e.pointerId) return
      const select = name === 'pointerup' && !moved(e)
      tap = null
      if (select) {
        const r = canvas.getBoundingClientRect()
        place(((e.clientX - r.left) * 2) / r.width - 1, 1 - ((e.clientY - r.top) * 2) / r.height)
      }
    })
  }

  function fields() {
    const data = { ...draft, category: category.value, comment: comment.value.trim() }
    if (validReport(data)) return data
    status.textContent = t(
      'Check the point and add a short comment.',
      'Vérifie le repère et ajoute un commentaire.',
    )
    return null
  }
  $('copyReport').onclick = async () => {
    const data = fields()
    if (!data) return
    const { title, body } = issue(data)
    const text = title + '\n\n' + body
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = t('Report copied.', 'Signalement copié.')
    } catch {
      const box = $('reportText')
      box.value = text
      box.hidden = false
      box.select()
    }
  }
  function fallback(data) {
    const { title, body } = issue(data)
    link.href = issues + '/new?' + new URLSearchParams({ title, body })
    link.textContent = t('Review and submit on GitHub', 'Vérifier et envoyer sur GitHub')
    link.hidden = false
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (sending || form.hidden) return
    const data = fields()
    if (!data) return
    if (location.origin !== new URL(site).origin) {
      fallback(data)
      link.focus()
      return
    }
    sending = true
    for (const button of [send, comment, category, $('reportMove'), $('reportClose')]) button.disabled = true
    link.hidden = true
    status.textContent = t('Publishing…', 'Envoi en cours…')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 22000)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
      })
      if (response.status === 409) {
        status.textContent = t(
          'Report pending. Check GitHub before retrying.',
          'Envoi en attente. Vérifie GitHub avant de réessayer.',
        )
        link.href = issues
        link.textContent = t('View issues', 'Voir les signalements')
        link.hidden = false
        return
      }
      if (response.status === 429) {
        const seconds = Number(response.headers.get('Retry-After'))
        const time = seconds > 0 && seconds <= 3600
          ? new Date(Date.now() + seconds * 1000).toLocaleTimeString()
          : null
        status.textContent = time
          ? t(
              'Report limit reached. Try again at ' + time + ' or submit directly on GitHub.',
              'Limite atteinte. Réessaie à ' + time + ' ou envoie le signalement directement sur GitHub.',
            )
          : t('Report limit reached. Try again later.', 'Limite atteinte. Réessaie plus tard.')
        fallback(data)
        link.focus()
        return
      }
      if (!response.ok) {
        fallback(data)
        status.textContent = t(
          'Could not publish. Your draft is here.',
          'Envoi refusé. Ton brouillon est conservé.',
        )
        return
      }
      const { number } = await response.json()
      if (!Number.isSafeInteger(number) || number < 1) throw new Error('Missing issue number')
      form.hidden = $('reportMove').hidden = true
      status.textContent = t('Thanks! Your report is public.', 'Merci ! Ton signalement est public.')
      link.href = issues + '/' + number
      link.textContent = t('View issue #', 'Voir le signalement nº ') + number
      link.hidden = false
      link.focus()
    } catch {
      status.textContent = t(
        'No confirmation. Check GitHub or retry with this draft.',
        'Aucune confirmation. Vérifie GitHub ou réessaie avec ce brouillon.',
      )
      link.href = issues
      link.textContent = t('View issues', 'Voir les signalements')
      link.hidden = false
    } finally {
      clearTimeout(timeout)
      sending = false
      for (const button of [send, comment, category, $('reportMove'), $('reportClose')])
        button.disabled = false
    }
  }
  form.oninput = () => {
    link.hidden = $('reportText').hidden = true
    status.textContent = ''
  }
  return {
    active: () => !!mode,
    dismiss,
    invalid() {
      hint.textContent = t('Invalid report link', 'Lien de signalement invalide')
      setMode('invalid')
    },
    open(scene) {
      restore(scene)
      point = scene.point
      hint.textContent = nearestStreet(point) || t('Reported location', 'Point signalé')
      locate = true
      setMode('view')
    },
    draw(camera) {
      if (!point) return
      projection.copy(point).project(camera)
      const { x, y, z } = projection
      pin.hidden = z < -1 || z > 1 || Math.abs(x) > 1 || Math.abs(y) > 1
      pin.style.left = (1 + x) * 50 + '%'
      pin.style.top = (1 - y) * 50 + '%'
      if (locate && (pin.hidden || Math.abs(x) > 0.9 || Math.abs(y) > 0.8)) focusPoint()
      locate = false
    },
  }
}
