import { arms, bodies } from '../src/portMap.js'
import './junctions.js'
import './chu.js'
import './saintSo.js'
import './reportedSites.js'
import './vollant.js'
import './salengro.js'
import './oldTown.js'
import './postes.js'
import './boisBlancs.js'
import './dunkerque.js'
import { postesPlots } from '../src/postesPlots.js'
import { salengroPlots } from '../src/salengroPlots.js'
import { esplanade } from '../src/deule.js'
import { waterfront } from '../src/waterfront.js'
import { south } from '../src/routes.js'
import { axes } from '../src/streetAxes.js'
import { perimeterStreets } from '../src/perimeterStreets.js'
import { graph, oldPaving } from '../src/crossings.js'
import { oldStreets } from '../src/oldStreets.js'
import { parkStreets, parkCorridors } from '../src/parkStreets.js'
import { insideWazemmes, neighbourhood } from '../src/southernStreets.js'
import { parkQuarter } from '../src/parkQuarter.js'
import { deesse } from '../src/deesse.js'
import { landmarks } from '../src/landmarks.js'
import { Batch, ROAD, SETTS, CLAY } from '../src/geometry.js'
import { oldBlocks } from '../src/oldBlocks.js'
import { waterBlocks } from '../src/waterBlocks.js'
import { southBlocks } from '../src/southBlocks.js'
import { extension, boulevards } from '../src/routes.js'
import { congressPlots } from '../src/congressPlots.js'
import { dedicated } from '../src/extension.js'
import { westBlocks } from '../src/westBlocks.js'
import { blocks } from '../src/blocks.js'
import { avenues } from '../src/avenues.js'
import { elevations } from '../src/elevations.js'
import { orbitFloor } from '../src/paving.js'
import { district } from '../src/stations.js'
import { districts } from '../src/districts.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { civicDistrict } from '../src/civic.js'
import { paving } from '../src/paving.js'
import { quarters } from '../src/quarters.js'
import { places } from '../src/places.js'

function mesh(batch) {
  const n = batch.positions.length / 3
  assert(n > 0 && batch.coords.length === 2 * n && batch.colors.length === 4 * n)
  assert(batch.positions.every(Number.isFinite) && batch.coords.every(Number.isFinite))
  assert(batch.indices.length % 3 === 0 && batch.indices.every((i) => i < n))
  if (batch.distantCount !== undefined) {
    assert(batch.distantCount > 0 && batch.distantCount <= batch.indices.length)
    assert.equal(batch.distantCount % 3, 0)
  }
}
for (const collection of [quarters, civicDistrict, districts, district])
  for (const batch of collection()) mesh(batch)
mesh(paving())
mesh(landmarks())
mesh(deesse())
// Rue Solférino and Boulevard Vauban have independent batches for the same neighbourhood.
let groups = 0
for (const batch of elevations()) if (batch.indices.length) groups++
assert.equal(
  groups,
  Object.keys(blocks).length +
    Object.keys(avenues).length +
    Object.keys(westBlocks).length +
    Object.keys(southBlocks).length +
    Object.keys(waterBlocks).length +
    Object.keys(oldBlocks).length,
)
// Every clipped reach must meet its neighbour on a complete edge.
function sharedBank(a, b) {
  const edges = new Set(b.map((p, i) => p.join() + '/' + b[(i + 1) % b.length].join()))
  return a.some((p, i) => edges.has(a[(i + 1) % a.length].join() + '/' + p.join()))
}
for (const [a, b] of [
  [arms[0], bodies[0]],
  [arms[1], bodies[3]],
  [arms[0], arms[1]],
  [arms[0], arms[2]],
])
  assert(sharedBank(a, b), 'Deûle reaches should share both bank endpoints')
// Snap the successive road segments together at the surveyed junctions.
const { leclerc, jardin, bigo, isly, desmoulins, bonte, canonniers } = extension
assert.deepEqual(boulevards.vauban.at(-1), leclerc[0])
assert.deepEqual(extension.ouest.at(-1), leclerc[1])
assert.deepEqual(jardin[0], leclerc[0])
assert.deepEqual(jardin.at(-1), bigo[0])
assert.deepEqual(leclerc.at(-1), bigo[0])
assert.deepEqual(bigo.at(-1), isly[0])
assert.deepEqual(isly[5], desmoulins[0])
assert.deepEqual(desmoulins.at(-1), bonte[0])
for (const [i, key] of [
  [0, 'lecorbusier'],
  [5, 'roubaix'],
  [7, 'carnot'],
  [9, 'urbanistes'],
]) {
  const [x, z] = canonniers[i]
  assert(
    extension[key].some(([u, v]) => u === x && v === z),
    'Rue des Canonniers at ' + key,
  )
}
for (const rows of [westBlocks, southBlocks, waterBlocks, oldBlocks].flatMap(Object.values)) {
  for (const [id] of rows) assert(!dedicated.includes(id), 'Overlapping façade on building ' + id)
}
for (const id of [
  34373521, 34374375, 34371520, 34403532, 20261180, 12536391, 17604659, 11295508, 11295509, 34407239,
  34407237, 34407238, 40268254, 34401005, 34400970, 21052732,
]) {
  assert(dedicated.includes(id), 'The city tiles must omit custom building ' + id)
}
// Compare actual centre lines, including split carriageways. Compare multisets
// so a second copy of a section also fails the check.
function segments(lines) {
  return lines
    .flatMap((points) =>
      points.slice(1).map((end, i) => [points[i].join(','), end.join(',')].sort().join('/')),
    )
    .sort()
}
// Compare both the old-town and perimeter portions. Pin the unnamed
// connectors separately so an import dropping them cannot pass by omission.
const northRoads = [...perimeterStreets, ...oldStreets]
for (const name of [
  'Boulevard Robert Schuman',
  'Boulevard Pierre de Coubertin',
  'Rue des Bateliers',
  'Résidence Ramadier',
  'Rue Paul Ramadier',
]) {
  const [, lines] = axes.find(([n]) => n === name)
  const source = lines.map(([, ...xy]) =>
    Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2)),
  )
  assert.deepEqual(
    segments(northRoads.filter((r) => r.name === name).map((r) => r.points)),
    segments(source),
    name,
  )
}
const junction = graph(northRoads).nodes
for (const branch of [
  [
    [332, -1267],
    [336, -1258],
    [342, -1244],
    [348, -1227],
    [355, -1215],
    [368, -1195],
    [373, -1188],
    [384, -1172],
    [412, -1139],
  ],
  [
    [320, -1323],
    [341, -1308],
    [357, -1300],
    [364, -1297],
    [368, -1295],
    [371, -1293],
    [393, -1283],
    [408, -1272],
    [415, -1269],
    [424, -1264],
  ],
  [
    [368, -1195],
    [384, -1226],
    [388, -1234],
    [390, -1238],
    [402, -1261],
    [404, -1266],
    [405, -1268],
    [408, -1272],
    [412, -1281],
  ],
  [
    [246, -1110],
    [265, -1122],
    [316, -1153],
    [334, -1164],
    [349, -1177],
    [355, -1184],
    [355, -1186],
    [357, -1191],
    [356, -1203],
    [355, -1215],
  ],
]) {
  for (let i = 1; i < branch.length; i++) {
    const prev = junction.get(branch[i - 1].join(':')),
      next = junction.get(branch[i].join(':'))
    assert(
      prev?.arms.some((a) => a.end === next && a.mat === ROAD),
      'Missing carriageway approaching ' + branch[i],
    )
  }
}
assert.deepEqual(
  axes.filter(([name]) => /^Rue du Général de Gaulle$/i.test(name)).map(([name]) => name),
  ['Rue du Général de Gaulle'],
)

for (const [name, extra] of [
  ['Boulevard Émile Dubuisson'],
  ['Boulevard des Cités Unies'],
  ['Rue de Tournai'],
  ['Rue Javary'],
  ['Rue Paul Duez'],
  ['Rue Saint-Sauveur'],
  ['Square Augustin Laurent'],
  ['Rue Charles Debierre'],
  ['Rue de Pas'],
  ['Rue du Nouveau Siècle'],
  ['Rue des Poissonceaux'],
  ['Rue Saint-Étienne'],
  ['Place Pierre Mendès France'],
  ['Rue des Frères Vaillant'],
  ['Rue des Stations'],
  ['Rue d’Antin'],
  ['Rue Alain de Lille'],
  ['Place Déliot'],
  ['Port fluvial · 10ᵉ Rue'],
  ['Port fluvial · 3ᵉ Avenue'],
  ['Rue Saint-Nicolas'],
  ['Rue du Sec-Arembault'],
  ['Rue de l’Hôpital Militaire'],
  ['Rue Jean Sans Peur'],
  ['Square Morisson'],
  ['Rue Pierre Dupont'],
  ['Rue Georges Maertens'],
  ['Rue Masséna'],
  ['Rue de la Bassée', extension.bassee],
  ['Boulevard de la Moselle', extension.moselle],
  ['Rue Casimir Delavigne', extension.delavigne],
  ['Rue Alfred de Musset', extension.musset],
]) {
  const [, lines] = axes.find(([n]) => n === name)
  const source = lines
    .map(([, ...xy]) => Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2)))
    .filter((points) => points[0][1] > -100)
  const model = neighbourhood.filter((r) => r.name === name).map((r) => r.points)
  if (extra) model.push(extra)
  assert.deepEqual(segments(model), segments(source), name)
}
for (const name of ['Boulevard de Leeds', 'Rue de Cologne']) {
  const [, lines] = axes.find(([n]) => n === name)
  const source = lines.map(([, ...xy]) =>
    Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2)),
  )
  if (name === 'Boulevard de Leeds')
    source.push([
      [869, -272],
      [867, -266],
      [897, -226],
    ])
  assert.deepEqual(
    segments(neighbourhood.filter((r) => r.name === name).map((r) => r.points)),
    segments(source),
    name,
  )
}
const local = neighbourhood.filter((road) => road.points.some(([x, z]) => insideWazemmes(x, z)))
assert(new Set(local.map((road) => road.name)).size >= 160)
for (const [prefix, minimum] of [
  ['ramadier', 8],
  ['palais', 200],
  ['metz', 90],
  ['stations', 275],
  ['park', 250],
  ['centre', 650],
  ['bassee', 455],
  ['bassin', 95],
  ['waz', 3000],
  ['moulins', 2000],
  ['southAxis', 275],
]) {
  const plots = Object.entries(oldBlocks)
    .filter(([key]) => key.startsWith(prefix))
    .flatMap(([, rows]) => rows)
  const surveyed = new Set(plots.map(([id]) => id))
  if (prefix === 'waz') {
    for (const [id, , , , , [flags, ...outline]] of postesPlots)
      if (/[23]/.test(flags) && outline.some(([x, z]) => insideWazemmes(x, z))) surveyed.add(id)
  }
  // Include the street fronts transferred from oldBlocks to the surveyed
  // Mauroy model, using the same neighbourhood boundaries on both sides.
  for (const [id, , , , , [flags, ...outline]] of salengroPlots) {
    if (!/[12]/.test(flags)) continue
    if (
      outline.some(
        ([x, z]) =>
          (prefix === 'centre' && z < 395) ||
          (prefix === 'park' && z >= 875 && z < 975) ||
          (prefix === 'palais' && x > 440 && z < 851),
      )
    )
      surveyed.add(id)
  }
  if (prefix === 'palais') {
    for (const [id] of congressPlots) {
      assert(dedicated.includes(id))
      surveyed.add(id)
    }
    for (const id of [34400999, 34400997, 34400998, 21049683]) {
      assert(dedicated.includes(id))
      surveyed.add(id)
    }
  }
  assert(surveyed.size >= minimum, prefix + ' street frontage coverage')
}
for (const name of [
  'Rue des Canonniers',
  'Avenue Le Corbusier',
  'Boulevard Montebello',
  'Boulevard Victor Hugo',
  'Rue des Postes',
  'Place de la Nouvelle Aventure',
])
  assert(
    axes.some(([title]) => title === name),
    name,
  )
// Check that the centre and shoulders of every arm remain paved through
// a junction. Raised footways cutting across a lane fail the height check.
const town = graph(oldStreets)
const pavingBatch = new Batch()
oldPaving(pavingBatch)
const topSurface = (x, z, { positions, indices, colors } = pavingBatch) => {
  let y = 0,
    kind = 0
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3]
    const height = positions[a + 1]
    if (height <= y || height > 0.25 || positions[b + 1] !== height || positions[c + 1] !== height) continue
    function turn(a, b) {
      return (positions[a] - x) * (positions[b + 2] - z) - (positions[b] - x) * (positions[a + 2] - z)
    }
    const p = turn(a, b),
      q = turn(b, c),
      r = turn(c, a)
    if (Math.abs(p + q + r) < 1e-7) continue
    if (Math.min(p, q, r) >= -1e-6 || Math.max(p, q, r) <= 1e-6) {
      y = height
      kind = colors[4 * indices[i] + 3]
    }
  }
  return kind
}
for (const key of ['-594:-748', '-26:-592', '-158:-801', '-690:-955', '-353:-756']) {
  const node = town.nodes.get(key)
  assert(node.arms.length >= 3, key)
  for (const arm of node.arms) {
    assert(Number.isFinite(arm.cut))
    const c = Math.cos(arm.angle),
      s = Math.sin(arm.angle)
    for (const offset of [-0.67, 0, 0.67]) {
      const d = Math.min(arm.d / 2, 2.1)
      const material = topSurface(node.x + c * d - s * offset * arm.r, node.z + s * d + c * offset * arm.r)
      assert([ROAD, SETTS, CLAY].includes(material), 'Paved crossing on ' + arm.name + ' at ' + key)
    }
  }
}
const quarter = new Batch()
parkQuarter(quarter)
const southGraph = graph(parkStreets)
const { arras, pontArras, faubourgArras, douai, porteDouai, strasbourg, strasbourgSud, febvrier } =
  parkCorridors
assert.deepEqual(arras.at(-1), pontArras[0])
assert.deepEqual(pontArras.at(-1), faubourgArras[0])
assert.deepEqual(douai.at(-1), porteDouai[0])
assert.deepEqual(strasbourg[0], south.dorez[4])
for (const end of [
  strasbourg.at(-1),
  strasbourgSud.at(-1),
  parkCorridors.alsace[0],
  parkCorridors.alsaceSud[0],
])
  assert(febvrier.some(([x, z]) => x === end[0] && z === end[1]))
// Sample the wearing course beneath painted lines along each approach.
for (const key of [
  '346:1038',
  '348:1126',
  '350:1221',
  '436:1302',
  '334:1443',
  '359:1410',
  '6:2162',
  '710:2093',
  '-181:2156',
]) {
  const node = southGraph.nodes.get(key)
  assert(node.arms.length >= 3, key)
  for (const arm of node.arms) {
    const along = Math.min(2, arm.d / 2)
    const c = Math.cos(arm.angle),
      s = Math.sin(arm.angle)
    for (const offset of [-0.65, 0, 0.65]) {
      const x = node.x + c * along - s * offset * arm.r
      const z = node.z + s * along + c * offset * arm.r
      assert.equal(topSurface(x, z, quarter), ROAD, arm.name + ' at ' + key)
    }
  }
}
assert(
  new Set(
    Object.values(oldBlocks)
      .flat()
      .map((r) => r[0]),
  ).size >= 2000,
)
const esplanadeBatch = new Batch()
esplanade(esplanadeBatch)
for (const [u, v] of [
  [-697, -445],
  [-792, -770],
  [-730, -685],
  [-871, -871],
]) {
  const [distance, x, z] = waterfront.facade
    .slice(1)
    .map(([c, d], i) => {
      const [a, b] = waterfront.facade[i],
        dx = c - a,
        dz = d - b
      const t = Math.min(1, Math.max(0, ((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz)))
      return [Math.hypot(a + t * dx - u, b + t * dz - v), a + t * dx, b + t * dz]
    })
    .sort((a, b) => a[0] - b[0])[0]
  assert(distance > 0)
  for (let j = 0; j <= 8; j++) {
    const k = j / 8
    assert.equal(
      topSurface(u + (x - u) * k, v + (z - v) * k, esplanadeBatch),
      ROAD,
      'Open side street at ' + u + ',' + v,
    )
  }
}
assert.deepEqual(south.montebello[0], bigo.at(-1))
for (const endpoint of [south.montebello.at(-1), south.victor[0], south.postes.at(-1)])
  assert(south.dorez.some(([x, z]) => Math.hypot(x - endpoint[0], z - endpoint[1]) < 5))
for (const [x, z] of [
  [-980, 1220],
  [-1257, 1704],
  [-954, 2094],
  [-333, 1764],
  [394, 1418],
  [285, 35],
  [555, -7],
  [606, 5],
  [537, -45],
  [-1174, 494],
  [-1192, 482],
  [963, -24],
  [468, -211],
  [-1444, 958],
  [-1851, 1537],
  [-2117, 1288],
  [-2228, 1125],
])
  assert(orbitFloor(x, z) < 5, 'Street camera at ' + x + ',' + z)

const approaches = places.filter((p) =>
  [
    'deesse',
    'bronze',
    'parvis',
    'trulin',
    'clef',
    'carnotarts',
    'dome',
    'lebasouest',
    'lebasest',
    'mhn',
    'jeanbart',
    'malus',
    'maubeuge',
    'gosselet',
    'folie',
    'quartierwaz',
    'artois',
    'meuniers',
    'bdstrasbourg',
    'febvrier',
    'portearras',
    'arras',
    'douai',
    'moulins',
    'portedouai',
  ].includes(p.file),
)
for (const preset of approaches.concat(
  places.slice(
    places.findIndex((p) => p.file === 'stso'),
    -2,
  ),
)) {
  for (const { x, z, y, d, pitch, angle } of [preset, preset.portrait]) {
    const span = d * Math.cos(pitch)
    assert(
      orbitFloor(x + span * Math.sin(angle), z + span * Math.cos(angle)) <= y + d * Math.sin(pitch) + 0.025,
      'Obstructed camera ' + preset.title,
    )
  }
}
assert.equal(new Set(places.map((p) => p.file)).size, places.length)
const previews = new Set()
const textureNames = [
  ...readFileSync(new URL('../scripts/textures.md', import.meta.url), 'utf8').matchAll(
    /^## public\/assets\/(\w+)\.webp/gm,
  ),
].map((match) => match[1])
assert(textureNames.includes('flandre'))
for (const p of places) {
  assert(!textureNames.includes(p.file), p.file + ' is reserved for a texture')
  const image = readFileSync(new URL('../public/assets/' + p.file + '.webp', import.meta.url))
  assert.equal(image.toString('ascii', 8, 12), 'WEBP')
  previews.add(image.toString('base64'))
}
assert.equal(previews.size, places.length, 'Each viewpoint must have its own preview')
console.log('Downtown geometry and viewpoint assets passed')

await import('./stream.js')
