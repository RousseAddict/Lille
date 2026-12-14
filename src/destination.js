import { site } from './reportData.js'
import { addressFragment, loadAddresses } from './addressSearch.js'

const $ = (id) => document.getElementById(id)
const french = navigator.language.startsWith('fr')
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

export function destinationControls(clear) {
  const pin = $('addressPin'), info = $('addressInfo'), copy = $('copyAddress')
  const link = $('addressLink'), locality = $('locality')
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
  }
}
