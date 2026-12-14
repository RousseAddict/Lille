// Prepare the standalone archive from IGN GéoPlateforme WFS and orthophoto data.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { ShapeUtils, Vector2 } from 'three'

import { onSite } from '../src/saintSoMap.js'
import { nearDeck } from '../src/dunkerqueMap.js'
import { inWaterGarden } from '../src/boisBlancsMap.js'
import { plantedGarden } from '../src/gardens.js'
import { line1, railway, postesDeck, faubourgPostes } from '../src/chuAxes.js'
import { bridges, ground } from '../src/lambret.js'
import { stops } from '../src/chuMetro.js'
import { dedicated } from '../src/extension.js'
import { waterfront, canal, approach, inBasin } from '../src/waterfront.js'
import { parkCorridors } from '../src/parkStreets.js'
import { waterBlocks } from '../src/waterBlocks.js'
import { southBlocks } from '../src/southBlocks.js'
import { westBlocks } from '../src/westBlocks.js'
import { south, extension, boulevards } from '../src/routes.js'
import { easternPlots } from '../src/east.js'
import { avenues } from '../src/avenues.js'
import { blocks } from '../src/blocks.js'
import { frontages } from '../src/plots.js'
const streetRoofs = new Set(
  [frontages, blocks, avenues, westBlocks, southBlocks, waterBlocks]
    .flatMap((source) => Object.values(source))
    .flat()
    .map(([id]) => 'batiment.' + id),
)
const dir = process.argv[2] || '.cache'
mkdirSync(dir, { recursive: true })
const assets = 'public/assets/'
const wms =
  'https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&FORMAT=image/jpeg&CRS=CRS:84&'
const wfs =
  'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:batiment&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&COUNT=5000&PROPERTYNAME=geometrie,hauteur,altitude_maximale_toit,altitude_minimale_sol,nature,nombre_d_etages,materiaux_de_la_toiture&BBOX='
const box = (x, z, w, h = w) =>
  [3.0635 + x / 70750, 50.63715 - (z + h) / 111240, 3.0635 + (x + w) / 70750, 50.63715 - z / 111240]
    .map((a) => a.toFixed(8))
    .join(',')
async function ensure(name, url) {
  const file = dir + '/' + name
  if (!existsSync(file)) {
    const res = await fetch(url)
    if (!res.ok) throw Error(res.status + ' ' + url)
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  }
  return file
}
for (const [name, width, resolution, west = -width / 2, north = -width / 2] of [
  ['chuOrtho', 3072, 3072, -3072, 1536],
  ['portOrtho', 3072, 3072, -4608, -768],
  ['fivesOrtho', 3072, 3072, 1536, -768],
  ['westOrtho', 1536, 2048, -2560, 640],
  ['old', 1024, 3072],
  ['stations', 1024, 4096, 300, -370],
  ['city', 4096, 4096],
  ['far', 12288, 4096],
]) {
  const file = await ensure(
    name + '.jpg',
    wms + 'WIDTH=' + resolution + '&HEIGHT=' + resolution + '&BBOX=' + box(west, north, width),
  )
  if (name !== 'old' && !existsSync(assets + name + '.webp'))
    execFileSync('magick', [
      file,
      '-resize',
      name === 'stations' ? '3072x3072' : resolution + 'x' + resolution,
      '-quality',
      '86',
      assets + name + '.webp',
    ])
}
// The central 3 px/m image keeps its original pixels. Pack a strip of the
// northern orthophoto down the right edge to stay within one 4096² sampler.
const insets=[["vieuxNord",-976,-1424,1536,974,3072,1948],["vieuxOuest",-930,-501,490,462,980,924],["beauxArts",-334,469,551,534,1102,1068]]
for (const [name,x,z,w,h,n,m] of insets)
  await ensure(name+'.jpg',wms+'WIDTH='+n+'&HEIGHT='+m+'&BBOX='+box(x,z,w,h))
const north=dir+'/vieuxNord.jpg'
execFileSync('magick',[
 '-size','4096x4096','xc:#756d61',
 dir+'/old.jpg','-geometry','+0+1024','-composite',
 '(',north,'-crop','3072x974+0+0','+repage','-resize','2560x1024!',')','-geometry','+0+0','-composite',
 '(',north,'-crop','3072x974+0+974','+repage','-resize','2560x1024!','-rotate','90',')','-geometry','+3072+1024','-composite',
 '(',dir+'/vieuxOuest.jpg','-resize','768x1024!',')','-geometry','+2560+0','-composite',
 '(',dir+'/beauxArts.jpg','-resize','768x1024!',')','-geometry','+3328+0','-composite',
 '-quality','86',assets+'old.webp'
])
const core = execFileSync('magick', [dir + '/city.jpg', '-depth', '8', 'rgb:-'], { maxBuffer: 52e6 })
// Preserve one metre samples and the original grid origin in the core.
const west = execFileSync(
  'magick',
  [dir + '/westOrtho.jpg', '-resize', '1536x1536', '-depth', '8', 'rgb:-'],
  { maxBuffer: 9e6 },
)
const southPhoto = await ensure(
  'southOrtho.jpg',
  wms + 'WIDTH=3072&HEIGHT=3072&BBOX=' + box(-2048, 1536, 3072),
)
execFileSync('magick', [
  southPhoto,
  '-crop',
  '3072x1024+0+0',
  '+repage',
  '-quality',
  '88',
  assets + 'southOrtho.webp',
])
const lower = execFileSync(
  'magick',
  [southPhoto, '-crop', '3072x512+0+512', '+repage', '-depth', '8', 'rgb:-'],
  { maxBuffer: 6e6 },
)
// One-metre sampling grid for material detection and the tree mask.
const stride = 8704,
  rows = 6144
const pixels = new Uint8Array(stride * rows * 3)
function paste(photo, x, z, w, h) {
  for (let i = 0; i < h; i++)
    pixels.set(photo.subarray(i * w * 3, (i + 1) * w * 3), ((z + 2048 + i) * stride + x + 4608) * 3)
}
for (const [name, x] of [
  ['portOrtho', -4608],
  ['fivesOrtho', 1536],
]) {
  const photo = execFileSync('magick', [dir + '/' + name + '.jpg', '-depth', '8', 'rgb:-'], {
    maxBuffer: 31e6,
  })
  paste(photo, x, -768, 3072, 3072)
}
const campus = execFileSync(
  'magick',
  [dir + '/chuOrtho.jpg', '-crop', '3072x2048+0+512', '+repage', '-depth', '8', 'rgb:-'],
  { maxBuffer: 20e6 },
)
paste(campus, -3072, 2048, 3072, 2048)
paste(west, -2560, 640, 1536, 1536)
paste(core, -2048, -2048, 4096, 4096)
paste(lower, -2048, 2048, 3072, 512)
import { streetSurvey } from './survey.mjs'
import { historicEdges } from './oldTown.mjs'
import { rim } from '../src/citadelle.js'
import { oldStreets } from '../src/oldStreets.js'
const buildings = new Map()
for (let j = 0; j < 12; j++)
  for (
    let i = j >= 8 ? -2 : j < 3 ? 0 : j < 6 ? -4 : -5;
    i < (j >= 9 ? 3 : j === 8 ? 6 : j < 3 ? 8 : 12);
    i++
  ) {
    const file = await ensure(
      'block' + j + i + '.json',
      wfs + box((i - 4) * 512, (j - 4) * 512, 512) + ',EPSG:4326',
    )
    const tile = JSON.parse(readFileSync(file))
    if (tile.numberMatched !== tile.numberReturned) throw Error('Incomplete ' + file)
    for (const f of tile.features) buildings.set(f.id, f)
  }
console.log(buildings.size, 'building records')

function simplify(ring) {
  const points = ring
    .slice(1)
    .map(([x, y]) => new Vector2(Math.round((x - 3.0635) * 707500), Math.round((50.63715 - y) * 1112400)))
  const tolerance = Math.hypot(points[0].x, points[0].y) < 3800 ? 2.3 : 5
  let i = 0
  while (i < points.length && points.length >= 3) {
    const n = points.length,
      a = points[(i + n - 1) % n],
      b = points[i],
      c = points[(i + 1) % n]
    const cross = Math.abs((a.x - c.x) * (b.y - c.y) - (a.y - c.y) * (b.x - c.x))
    if (cross <= tolerance * a.distanceTo(c) || b.distanceTo(a) < tolerance) {
      points.splice(i, 1)
      if (i) i--
    } else i++
  }
  return points
}
const tiles = new Map(),
  built = new Uint8Array(stride * rows)
let seed = 120607
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
function cell(x, z) {
  const key = (Math.floor(x / 256) + 8) * 32 + Math.floor(z / 256) + 8
  if (!tiles.has(key))
    tiles.set(key, { x: Math.floor(x / 256) * 256 + 128, z: Math.floor(z / 256) * 256 + 128, records: [] })
  return tiles.get(key).records
}
const pixel = (x, z) =>
  x < -4608 || x >= 4096 || z < -2048 || z >= 4096 ? -1 : Math.floor(x + 4608) + stride * Math.floor(z + 2048)
// Rasterise these footprints for the vegetation mask before replacing their meshes.
const detailed = new Set(
  [
    ...dedicated,
    // Hotel, casino and theatre, with the offices along the eastern ring road
    11203532,
    21049608,
    21049504,
    ...easternPlots.map(([id]) => id),
    // Université Catholique, Saint-Maurice, station access and the Tri Postal annex
    34398419,
    34398420,
    34400714,
    34400850,
    34407201,
    // Sébastopol, Saint-Michel, Nouveau Siècle and Place aux Oignons
    34400694,
    34400695,
    34376998,
    34400712,
    20187216,
    19616640,
    19616652,
    19616649,
    19616636,
    20949039,
    // Sacré-Cœur, Hôtel de Ville, Palais des Beaux-Arts and the Préfecture courtyard
    34396561,
    21055699,
    34400586,
    34400725,
    34400724,
    34400691,
    34400722,
    34400723,
    // République métro amphitheatre
    40268179,
    // Palais Rihour, war memorial, métro skylight, kiosk and the Rue Basse corner
    34399493,
    34399492,
    34400676,
    34400677,
    34402652,
    // Historic centre, cathedral, campanile and city hall belfry
    16307877,
    16307878,
    34403779,
    34404985,
    34403825,
    21055700,
    // The two ends of rue Esquermoise, the small houses and the Rang du Beauregard
    34402738,
    34402735,
    34402734,
    34402737,
    34402741,
    34399683,
    34399687,
    34403610,
    34403597,
    34403596,
    34403599,
    34403593,
    34403598,
    34403560,
    34403559,
    34403815,
    34403812,
    34403814,
    34403816,
    34403818,
    34403817,
    34403810,
    34403813,
    34403586,
    34403587,
    34403585,
    34403583,
    34403581,
    34403580,
    34403576,
    34403577,
    34403574,
    34403570,
    34403572,
    34403571,
    34403573,
    34403566,
    34403582,
    34403584,
    34403589,
    34403588,
    // Carlton, Bellevue corner, theatre steps and the corner facing the Bourse
    34403545,
    34399702,
    34399700,
    34399699,
    34399780,
    34399778,
    34399736,
    34399774,
    34399456,
    34399457,
    34399448,
    34399473,
    34399474,
    34399481,
    34399472,
    34399482,
    // Lille-Flandres and its platform buildings
    6230866,
    34400715,
    34399495,
    34400754,
    34400755,
    34400751,
    34400756,
    34401006,
    34400877,
    34400875,
    34400876,
    34400878,
    34400879,
    // Lille-Europe, Tour de Lille and Tour Lilleurope
    34407245,
    34407234,
    34407247,
    34407235,
    34407236,
    34407246,
    34407243,
    // Euralille
    34401009,
    34407212,
    34407213,
    34407233,
    34401007,
    34407232,
    34401008,
    34400880,
    34400881,
    34400882,
    34400883,
    34400884,
    34400885,
    34400886,
    34400887,
    34407214,
    34407215,
    11203357,
  ].map((n) => 'batiment.' + n),
)
// Keep the backs of deep buildings when modelling their street wings separately.
// Each plane is measured in metres from the mapped street line.
const rearLots = new Map()
function cutBack(ids, x, z, u, v, depth) {
  const length = Math.hypot(u - x, v - z)
  for (const id of ids)
    rearLots.set(
      'batiment.' + id,
      (p) => ((p.x / 10 - x) * (v - z) - (p.y / 10 - z) * (u - x)) / length - depth,
    )
}
cutBack([34399770, 34399769, 34399767, 34399766, 34399762, 34399760, 34399765], -9, 87, -46.3, 15.9, 11)
cutBack([34399447], 32.1, 77.3, 14.6, 92.3, 12)
cutBack([34399449, 34399458, 34399462, 34399468], 92, 30, 32.1, 77.3, 10.3)
function behindFront(ring, distance) {
  const out = []
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length]
    const u = distance(a),
      v = distance(b)
    if (u >= 0) out.push(a)
    if (u >= 0 !== v >= 0)
      out.push(
        a
          .clone()
          .lerp(b, u / (u - v))
          .round(),
      )
  }
  return out
}
const streets = historicEdges(buildings, simplify, detailed, streetRoofs)
const survey = streetSurvey(buildings, [
  ...streets,
  ...[frontages, blocks, avenues, westBlocks, southBlocks, waterBlocks]
    .flatMap((source) => Object.values(source)).flat(),
])
let count = 0
for (const { geometry, properties: p, id } of buildings.values())
  for (const polygon of geometry.coordinates) {
    let [outer, ...holes] = polygon.map(simplify)
    if (outer.length < 3 || Math.abs(ShapeUtils.area(outer)) < 300) continue
    holes = holes.filter((a) => a.length >= 3)
    let points = [outer, ...holes].flat()
    const xs = outer.map((p) => p.x / 10),
      zs = outer.map((p) => p.y / 10)
    const x = (Math.min(...xs) + Math.max(...xs)) / 2,
      z = (Math.min(...zs) + Math.max(...zs)) / 2
    let triangles = ShapeUtils.triangulateShape(outer, holes)
    let red = 0,
      dark = 0,
      samples = 0
    for (const [a, b, c] of triangles) {
      const A = points[a],
        B = points[b],
        C = points[c]
      const v = pixel((A.x + B.x + C.x) / 30, (A.y + B.y + C.y) / 30) * 3
      let r = pixels[v],
        g = pixels[v + 1],
        b2 = pixels[v + 2]
      if (r > g * 1.22 && r > b2 * 1.27) red++
      if ((r + g + b2) / 3 < 115) dark++
      samples++
      const x0 = Math.floor(Math.min(A.x, B.x, C.x) / 10),
        x1 = Math.ceil(Math.max(A.x, B.x, C.x) / 10)
      const z0 = Math.floor(Math.min(A.y, B.y, C.y) / 10),
        z1 = Math.ceil(Math.max(A.y, B.y, C.y) / 10)
      for (let i = x0; i <= x1; i++)
        for (let j = z0; j <= z1; j++) {
          const inside = (a, b) => (i * 10 - a.x) * (b.y - a.y) - (j * 10 - a.y) * (b.x - a.x) <= 0
          if (inside(A, B) && inside(B, C) && inside(C, A)) built[pixel(i, j)] = 1
        }
    }
    // The exchange covers many small cadastral lots. Replace the whole courtyard block.
    if (
      detailed.has(id) ||
      (Math.abs((x - 55.6) * 0.816 - (z - 12.1) * 0.578) < 20.8 &&
        Math.abs((x - 55.6) * 0.578 + (z - 12.1) * 0.816) < 16.8)
    )
      continue
    if (rearLots.has(id)) {
      outer = behindFront(outer, rearLots.get(id))
      if (outer.length < 3) continue
      holes = holes.map((h) => behindFront(h, rearLots.get(id))).filter((h) => h.length >= 3)
      triangles = ShapeUtils.triangulateShape(outer, holes)
      points = [outer, ...holes].flat()
    }
    let h = p.hauteur || (p.nombre_d_etages || 2) * 3.3
    h = Math.max(2, h)
    if (rearLots.has(id)) h = Math.min(h, 16)
    const roof = red > samples * 0.23 ? 1 : dark > samples * 0.56 ? 2 : 3
    const rise = p.altitude_maximale_toit - p.altitude_minimale_sol - h
    const pitch =
      streetRoofs.has(id) || rearLots.has(id) ? 0 : rise > 0 ? Math.min(8, rise) : roof === 3 ? 0 : 3
    if (!triangles.length) continue
    // Tile-relative decimetres preserve the precision beyond ±3276 metres.
    const ox = (Math.floor(x / 256) * 256 + 128) * 10,
      oz = (Math.floor(z / 256) * 256 + 128) * 10
    const generic = !streetRoofs.has(id) && !rearLots.has(id)
    const industrial =
      /industriel|agricole|entrepôt/i.test(p.nature) ||
      (x < -2200 && z > 900 && z < 1660 && Math.abs(ShapeUtils.area(outer)) > 80000)
    const sides = survey.scan(id, x, z, outer, holes)
    const record = cell(x, z)
    record.push(
      points.length,
      holes.length,
      triangles.length,
      Math.round(h * 10),
      Math.round(pitch * 10),
      roof | (generic ? 4 : 0) | (industrial ? 8 : 0) | (sides ? 16 : 0),
      ...holes.map((a) => a.length),
      ...points.flatMap((p) => [p.x - ox, p.y - oz]),
      ...triangles.flat(),
      ...(sides ?? []),
    )
    count++
  }
// Omit sampled crowns where surveyed avenues and forecourts have explicit planting.
const axes = Object.values({
  ...boulevards,
  ...extension,
  ...south,
  ...parkCorridors,
  ...waterfront,
  approach,
}).flatMap((points) =>
  points.slice(1).map(([u, v], i) => {
    const [x, z] = points[i],
      dx = u - x,
      dz = v - z
    return [x, z, dx, dz, dx * dx + dz * dz]
  }),
)
function planted(x, z) {
  if (x > -902 && x < -680 && Math.abs(z - 2103 - (x + 876) * 0.09) < 14) return true
  // Preserve the walkway from Place Déliot to the two campus entrances.
  if (x > 316 && x < 386 && Math.abs(z - 1941 + 0.448 * (x - 349)) < 19) return true
  if (plantedGarden(x, z) || (x > 536 && x < 598 && z > -169 && z < -79)) return true
  if (
    (x > 1610 && x < 1700 && z > 25 && z < 83) ||
    (x > 1994 && x < 2230 && z > 930 && z < 1175) ||
    (x > 1853 && x < 1892 && z > 413 && z < 447) ||
    (x > 1709 && x < 1755 && z > 297 && z < 371)
  )
    return true
  if (
    x < -1000 &&
    x > -1700 &&
    z < -110 &&
    z > -700 &&
    rim.some(([a, b], i) => {
      const [u, v] = rim[(i + 1) % rim.length],
        dx = u - a,
        dz = v - b,
        t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < 20 ** 2
    })
  )
    return true
  if (
    x < 160 &&
    x > -216 &&
    z < -404 &&
    z > -1239 &&
    oldStreets.some(
      ({ name, points }) =>
        name === 'Avenue du Peuple-Belge' &&
        points.slice(1).some(([u, v], i) => {
          const [a, b] = points[i],
            dx = u - a,
            dz = v - b,
            t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
          return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < 13 ** 2
        }),
    )
  )
    return true
  if (x > 423 && x < 892 && z > 1080 && z < 1250) return true
  if (x < -586 && x > -770 && z > -130 && z < 10 && inBasin(x, z)) return true
  if (
    x < -670 &&
    x > -1100 &&
    z < -40 &&
    canal.slice(1).some(([u, v], i) => {
      const [a, b] = canal[i],
        dx = u - a,
        dz = v - b,
        t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < (i < 13 ? 36 : 19) ** 2
    })
  )
    return true
  if (x > 72 && x < 208 && z > -145 && z < 0 && Math.abs(x + z * 0.55 - 123) < 30) return true
  if (Math.hypot(x + 1346, z + 426) < 148) return true

  if (Math.hypot(x + 954, z - 2094) < 62 || Math.hypot(x + 978, z - 1220) < 66) return true
  if (x > 404 && x < 592 && z > -131 && z < 49) return true
  if (x > 897 && x < 1172 && z > 0 && z < 190 && z > (x - 970) * 1.57 - 92) return true
  if (x > 350 && x < 742 && z > -53 && z < 140) return true
  if (x < -1100 && x > -1301 && z > 340 && z < 571 && Math.abs((x + 1213) * 0.83 + (z - 471) * 0.55) < 51)
    return true
  return axes.some(([a, c, dx, dz, l]) => {
    const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - c) * dz) / l))
    return (x - a - t * dx) ** 2 + (z - c - t * dz) ** 2 < 14 * 14
  })
}
import { landscaped } from '../src/northCourt.js'
import { roadMask, roadside } from './roadside.mjs'
// Trees and street furniture are explicitly positioned around the new
// parvis, cycle track and basement access, including the two rows of limes.
function furnishedSquare(x, z) {
  if (inWaterGarden(x, z) || nearDeck(x, z)) return true
  if (Math.hypot(x + 953.5, z - 2094) < 61) return true
  if (x > -1318 && x < -1060 && z > 2310 && z < 2428) return true
  if (x > -1011 && x < -921 && z > 2148 && z < 2201) return true
  if (x > -2401 && x < -2349 && z > 181 && z < 227) return true
  if (x > -2145 && x < -1988 && z > 525 && z < 739) return true
  if (landscaped(x, z)) return true
  return (x > 330 && x < 475 && z > 718 && z < 893) ||
    (z > 571 && z < 760 && x > 322 + (z - 571) * 0.161 && x < 389 + (z - 571) * 0.161) ||
    (z > 395 && z < 570 && Math.abs(x - 320 - 0.09 * (z - 395)) < 11) ||
    (x > 450 && x < 640 && Math.abs(z - 823 + 0.3 * (x - 450)) < 6)
}
const local = (v) => Math.round((v - Math.floor(v / 256) * 256 - 128) * 10)
roadside(
  (x, z) => built[pixel(x, z)],
  (x, z, angle, kind) => {
    if (furnishedSquare(x, z)) return
    cell(x, z).push(-2, local(x), local(z), Math.round(angle * 1000), kind)
  },
)
const onRoad = roadMask(pixel, built)
// Open cuts and bridges are independent of the surface street graph.
// Clear the vegetation mask along their decks and the two elevated stops.
for (const [points, width] of [...bridges, ...ground, [postesDeck, 10], [faubourgPostes, 7], [line1, 6], [railway, 6]]) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i]
    const dx = u - x,
      dz = v - z,
      length = Math.hypot(dx, dz)
    for (let j = 0; j < length; j += 0.65)
      for (let t = -width - 3; t < width + 3; t += 0.65)
        built[pixel(x + (j * dx - t * dz) / length, z + (j * dz + t * dx) / length)] = 1
  }
}
for (const [x, z, a] of stops)
  for (let j = -32; j < 32; j += 0.65)
    for (let t = -16; t < 16; t += 0.65)
      built[pixel(x + j * Math.cos(a) - t * Math.sin(a), z + j * Math.sin(a) + t * Math.cos(a))] = 1

let trees = 0
// Sample the extension last to keep the established trees elsewhere unchanged.
function plantStrip(i, start, end) {
  for (let j = start; j < end; j += 6) {
    const x = i + random() * 6,
      z = j + random() * 6,
      k = pixel(x, z)
    if (built[k] || (z > 991 && z < 1406 && Math.abs(x - 391 - 0.022 * (z - 1190)) < 41)) continue
    let leafy = 0
    for (const off of [
      0,
      -2,
      2,
      2 * stride,
      -2 * stride,
      -2 * stride - 2,
      2 * stride + 2,
      2 * stride - 2,
      -2 * stride + 2,
    ]) {
      const v = (k + off) * 3,
        r = pixels[v],
        g = pixels[v + 1],
        b = pixels[v + 2]
      if (g > r * 1.046 && g > b * 1.043 && g > 31 && g < 127 && !built[k + off]) leafy++
    }
    if (leafy >= 5 && !planted(x, z)) {
      if (onRoad(x, z)) continue
      const height = Math.round(65 + random() * 100)
      // Keep the Bateliers forecourt, restored cycle paths and planted
      // clearings free of tree crowns sampled from the previous layout.
      if (
        x > 138 &&
        x < 371 &&
        z > -1281 &&
        z < -988 &&
        ((x < 313 && z < -1064 && z > -1269) ||
          Math.abs(z + 1066 + 0.59 * (x - 174)) < 14 ||
          (x > 240 && x < 356 && z > -1108 && z < -1002))
      )
        continue
      // The two rows along Dubuisson and the parvis have their own planting.
      // Keep the random sequence stable beyond the edge of this strip.
      if (z > 435 && z < 660 && Math.abs(x - 914 - 0.313 * (z - 474)) < 23) continue
      if (furnishedSquare(x, z) || Math.hypot(x - 564, z - 842) < 15) continue
      if (onSite(x,z)) continue
      cell(x, z).push(-1, local(x), local(z), height)
      trees++
    }
  }
}
for (let i = -4602; i < 4090; i += 6)
  plantStrip(
    i,
    i < -4096 ? 1032 : i < -2048 || i >= 2048 ? -504 : -2040,
    i >= -2040 && i < 1014 ? 2550 : 2040,
  )
for (let i = -3066; i < -516; i += 6) plantStrip(i, i >= -2040 ? 2550 : 2040, 4086)
console.log('Vieux-Lille, museum, Postes, port and Bois-Blancs survey', survey.stats)
const packed = [-32768, 4]
for (const tile of [...tiles.values()].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))) {
  packed.push(tile.x, tile.z, tile.records.length & 65535, tile.records.length >>> 16)
  for (const n of tile.records) packed.push(n)
}
console.log(count, 'generated buildings,', trees, 'trees')
writeFileSync(assets + 'lille.bin', gzipSync(new Int16Array(packed), { level: 9 }))
