import { Vector3 } from 'three'
import { site } from './reportData.js'
import { addressFragment, loadAddresses } from './addressSearch.js'
import { french } from './touch.js'

const $ = (id) => document.getElementById(id)
const t = (en, fr) => french ? fr : en
let loading

// Reuse a pending download when a shared link and the gallery open together.
// A failed request can be retried on the next gallery open.
export function getAddresses() {
  loading ??= loadAddresses().catch(() => {
    loading = null
    return null
  })
  return loading
}

export function addressControls(clear) {
  const pin = $('addressPin'), info = $('addressInfo'), copy = $('copyAddress')
  const link = $('addressLink'), locality = $('locality')
  const projection = new Vector3()
  const label = t('Copy link', 'Copier le lien')
  const buttonText = copy.querySelector('span')
  let current, timer
  $('clearAddress').onclick = clear
  $('clearAddress').setAttribute('aria-label', t('Clear destination', 'Effacer la destination'))
  copy.onclick = async () => {
    const address = current
    try {
      await navigator.clipboard.writeText(link.value)
      if (address !== current) return
      buttonText.textContent = t('Copied', 'Lien copié')
      clearTimeout(timer)
      timer = setTimeout(() => buttonText.textContent = label, 2000)
    } catch {
      if (address !== current) return
      link.hidden = false
      locality.hidden = true
      link.focus()
      link.select()
    }
  }
  return {
    get current() { return current },
    show(address) {
      current = address
      info.hidden = !address
      pin.hidden = link.hidden = true
      locality.hidden = false
      clearTimeout(timer)
      buttonText.textContent = label
      if (!address) return
      locality.textContent = address.locality || t('Street', 'Voie')
      link.value = site + '#' + addressFragment(address)
    },
    draw(camera) {
      if (!current) return
      projection.set(current.x, current.number ? 1.6 : 0.35, current.z).project(camera)
      const { x, y, z } = projection
      pin.hidden = z < -1 || z > 1 || Math.abs(x) > 1 || Math.abs(y) > 1
      pin.style.left = (1 + x) * 50 + '%'
      pin.style.top = (1 - y) * 50 + '%'
    },
  }
}
