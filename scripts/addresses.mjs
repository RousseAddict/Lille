// Rebuild from the Nord CSV export of the Base Adresse Nationale. Normal
// site builds use the checked-in extract and never need the source download.
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { createGunzip, gzipSync } from 'node:zlib'
import { axes } from '../src/streetAxes.js'
import { inCity, mapPoint } from '../src/reportData.js'
import { onRoad, roadKey } from '../src/addressView.js'

// The 512 m survey rows in prepare.mjs have different east and west limits.
// The aerial backdrop and navigation rectangle both extend past the survey.
function covered(x, z) {
  if (!inCity({ x, z, y: 0 })) return false
  if (z < -512) return x >= -2048 && x < 2048
  if (z < 1024) return x >= -4096
  if (z < 2048) return true
  return x >= -3072 && x < (z < 2560 ? 1024 : -512)
}

const groups = new Map()
const named = new Set()
const source = createReadStream(process.argv[2] || '.cache/adresses-59.csv.gz')
const lines = createInterface({ input: source.pipe(createGunzip()), crlfDelay: Infinity })
let fields, count = 0
for await (const line of lines) {
  if (!fields) {
    fields = line.split(';')
    for (const [i, name] of Object.entries({ 2: 'numero', 3: 'rep', 4: 'nom_voie', 5: 'code_postal',
      7: 'nom_commune', 9: 'nom_ancienne_commune', 12: 'lon', 13: 'lat' })) {
      if (fields[i] !== name) throw Error('Unexpected BAN column ' + i)
    }
    continue
  }
  if (!line) continue
  const row = line.split(';')
  if (row.length !== fields.length) throw Error('Unexpected BAN row: ' + row[0])
  const { x, z } = mapPoint(+row[12], +row[13])
  if (!covered(x, z) || !row[2] || !row[4]) continue
  const [, , num, rep, name, zip, , city, , former] = row.map((s) => s.replace(/^"|"$/g, '').replaceAll('""', '"'))
  const town = former && former !== city ? former + ' · ' + city : city
  const key = name + '/' + town
  if (!groups.has(key)) groups.set(key, { name, town, houses: [] })
  const suffix = /^(bis|ter|quater)$/i.test(rep) ? rep.toLowerCase() : rep.toUpperCase()
  const number = num + (rep ? ' ' + suffix : '')
  groups.get(key).houses.push([number, Math.round(x), Math.round(z), zip])
  named.add(roadKey(name))
  count++
}
if (!count) throw Error('No addresses within the Lille survey')

// Pick an existing point near the centre, never the empty space between
// disjoint segments or the inside of a bend.
function centre(name, points) {
  const x = points.reduce((sum, p) => sum + p[1], 0) / points.length
  const z = points.reduce((sum, p) => sum + p[2], 0) / points.length
  const distance = (p) => Math.hypot(p[1] - x, p[2] - z)
  const [, u, v] = points.reduce((a, b) => distance(a) <= distance(b) ? a : b)
  const road = onRoad(name, u, v)
  if (road && covered(road.x, road.z)) return [Math.round(road.x), Math.round(road.z)]
  return [u, v]
}
const compare = new Intl.Collator('fr', { numeric: true }).compare
const rows = []
for (const { name, town, houses } of groups.values()) {
  houses.sort((a, b) => compare(a[0], b[0]) || a[1] - b[1] || a[2] - b[2])
  rows.push([name, town, ...centre(name, houses), houses])
}
// Include paths, squares and other named roads without a street number.
for (const [name, lines] of axes) {
  if (named.has(roadKey(name))) continue
  const points = []
  for (const line of lines) {
    for (let i = 1; i < line.length; i += 2) {
      if (covered(line[i], line[i + 1])) points.push([null, line[i], line[i + 1]])
    }
  }
  if (points.length) {
    rows.push([name, '', ...centre(name, points), []])
    named.add(roadKey(name))
  }
}
rows.sort((a, b) => compare(a[0], b[0]) || compare(a[1], b[1]))
const data = gzipSync(JSON.stringify(rows), { level: 9 })
writeFileSync('public/addresses.bin', data)
console.log(count, 'addresses on', groups.size, 'streets,', rows.length - groups.size, 'additional IGN names,', data.length, 'bytes')
