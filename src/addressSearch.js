import { inflate } from './inflate.js'
import { normalize } from './viewpointSearch.js'

const abbreviations = new Map([
  ['av', 'avenue'], ['bd', 'boulevard'], ['bld', 'boulevard'], ['pl', 'place'],
  ['r', 'rue'], ['st', 'saint'], ['ste', 'sainte'], ['imp', 'impasse'],
])

const expand = (token) => abbreviations.get(token) || token

function result(street, house) {
  const { name, town } = street
  const [number, x, z, postal] = house || ['', street.x, street.z, street.postal]
  const title = number ? number + ' ' + name : name
  const locality = [postal, town].filter(Boolean).join(' ')
  return { name, number, title, x, z, locality }
}

// Use the name and location, never a row number that changes on the next import.
export function addressFragment({ title, x, z }) {
  return new URLSearchParams({ address: title }).toString() + '&at=' + x + ',' + z
}

export function addressIndex(rows) {
  const streets = rows.map(([name, town, x, z, houses]) => {
    const text = normalize(name).split(' ').map(expand).join(' ')
    const postal = [...new Set(houses.map((h) => h[3]))].sort().join(' / ')
    const joined = normalize(name.replace(/[’'‑-]/g, ''))
    const words = new Set([...text.split(' '), ...joined.split(' ')])
    return { name, town, x, z, houses, postal, text, words: [...words], city: normalize(town).split(' ') }
  })

  const names = new Set(streets.map((street) => street.text))

  function resolve(hash) {
    if (!hash.startsWith('#address=') || hash.length > 400) return null
    const params = new URLSearchParams(hash.slice(1))
    const title = params.get('address'), at = params.get('at')
    if (!title || !at) return null
    for (const street of streets) {
      if (street.name === title && street.x + ',' + street.z === at) return result(street)
      if (!title.endsWith(' ' + street.name)) continue
      const match = street.houses.find(([n, x, z]) => n + ' ' + street.name === title && x + ',' + z === at)
      if (match) return result(street, match)
    }
    return null
  }

  function search(query) {
    const phrase = normalize(query)
    if (phrase.length < 2) return []
    const tokens = phrase.split(' ')
    const zip = tokens.find((term) => /^\d{5}$/.test(term))
    if (zip) tokens.splice(tokens.indexOf(zip), 1)
    // Keep numbers in names such as Rue du 11 Novembre. Accept a house number
    // before the name or at the end, with an optional attached or separate suffix.
    const number = /^(\d{1,4})([a-z]\w*)?$/
    // A standalone r is the abbreviation for rue.
    const suffixPattern = /^(bis|ter|quater|cr|[a-qs-z]\d{0,2}|\d{1,2})$/
    let house = '', suffix = ''
    const leading = number.exec(tokens[0])
    const trailingSuffix = suffixPattern.test(tokens[tokens.length - 1]) && number.test(tokens[tokens.length - 2])
    const trailing = number.exec(tokens[tokens.length - (trailingSuffix ? 2 : 1)])
    if (leading) {
      house = String(+leading[1])
      tokens.shift()
      suffix = leading[2] || (suffixPattern.test(tokens[0]) ? tokens.shift() : '')
      if (suffix === 'bis' && /^\d+$/.test(tokens[0])) suffix += ' ' + tokens.shift()
    } else if (trailing && !names.has(tokens.map(expand).join(' '))) {
      house = String(+trailing[1])
      suffix = trailingSuffix ? tokens.pop() : trailing[2] || ''
      tokens.pop()
    }
    const terms = tokens.map(expand)
    if (!terms.length) return []
    const hits = []
    for (const street of streets) {
      const { words, text, city, postal, town } = street
      if (zip && !postal.includes(zip)) continue
      const streetTerms = terms.filter((term) => !city.includes(term) || words.includes(term))
      if (!streetTerms.length || !streetTerms.every((term) => words.some((word) => word.startsWith(term)))) continue
      const key = streetTerms.join(' ')
      let score = text === key ? 0 : text.startsWith(key) ? 1 : text.endsWith(' ' + key) ? 2 : 3
      if (town !== 'Lille') score += 0.25
      if (!house) {
        hits.push({ street, score })
        continue
      }
      for (const entry of street.houses) {
        const [n, , , code] = entry
        if (zip && code !== zip) continue
        if (n !== house && !n.startsWith(house + ' ')) continue
        const rep = n.slice(house.length + 1).toLowerCase()
        if (suffix && !rep.startsWith(suffix)) continue
        hits.push({ street, entry, score: score + (rep === suffix ? 0 : 0.5) })
      }
    }
    return hits
      .sort((a, b) => a.score - b.score || a.street.name.length - b.street.name.length)
      .slice(0, 6)
      .map(({ street, entry }) => result(street, entry))
  }
  return { resolve, search }
}

export async function loadAddresses() {
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timeout = setTimeout(() => controller?.abort(), 15000)
  try {
    const response = await fetch(globalThis.localFiles?.addresses ?? './addresses.bin', { signal: controller?.signal })
    if (!response.ok) throw Error('Address index unavailable')
    return addressIndex(JSON.parse(new TextDecoder().decode(await inflate(response))))
  } finally {
    clearTimeout(timeout)
  }
}
