import assert from 'node:assert/strict'
import { Batch, ROAD } from '../src/geometry.js'
import { portSpan, boisRamp, canteleuSpan, onDeck } from '../src/dunkerqueMap.js'
import { orbitFloor } from '../src/paving.js'
import { dunkerque } from '../src/dunkerque.js'
import { boisStreets } from '../src/boisBlancsMap.js'
import { perimeterStreets } from '../src/perimeterStreets.js'
import { dorez, mouths } from '../src/dorez.js'
import { lambret } from '../src/lambret.js'
import { quayPlots } from '../src/quayPlots.js'
import { checkPlots, checkCameras } from './lanes.js'

checkPlots('Dorez and the port', quayPlots, [])
checkCameras('viaducpostes', 'lillenium', 2)
checkCameras('quaidunkerque', 'rampebois', 2)
const replaced = [...boisStreets, ...perimeterStreets].filter(onDeck)
assert.equal(replaced.length, 6)
assert(!replaced.some((s) => s.name.includes('Port fluvial')))

// The junction audit only samples horizontal triangles close to the ground.
// Here intersect the actual sloping road triangles with a vertical line.
// At grade-separated crossings retain both surfaces.
function roadHeights(...models) {
  const batch = new Batch()
  for (const build of models) build(batch)
  const { positions: p, colors, indices } = batch
  const planes = []
  for (let i = 0; i < indices.length; i += 3) {
    if (colors[indices[i] * 4 + 3] !== ROAD) continue
    const a = 3 * indices[i],
      b = 3 * indices[i + 1],
      c = 3 * indices[i + 2]
    const x = p[a],
      z = p[a + 2],
      dx = p[b] - x,
      dz = p[b + 2] - z,
      u = p[c] - x,
      v = p[c + 2] - z
    const area = dx * v - dz * u
    if (Math.abs(area) < 1e-7) continue
    planes.push((X, Z) => {
      const s = ((X - x) * v - (Z - z) * u) / area,
        t = ((Z - z) * dx - (X - x) * dz) / area
      if (s >= -1e-6 && t >= -1e-6 && s + t <= 1.000001)
        return p[a + 1] * (1 - s - t) + s * p[b + 1] + t * p[c + 1]
    })
  }
  return (x, z) => planes.map((fn) => fn(x, z)).filter(Number.isFinite)
}

const port = roadHeights(dunkerque)
for (const axis of [portSpan, boisRamp, canteleuSpan]) {
  for (const [x, z, height] of axis) {
    const y = orbitFloor(x, z)
    assert(y > height + 3 && y < height + 4, 'Camera on the deck ' + [x, z])
  }
  for (let i = 1; i < axis.length; i++) {
    const [x, z, h] = axis[i - 1],
      [u, v, y] = axis[i],
      dx = u - x,
      dz = v - z,
      len = Math.hypot(dx, dz)
    assert(Math.abs(y - h) / len < 0.1, 'Broken gradient at ' + [x, z])
    const reach = axis === boisRamp ? 2.31 : 4.76
    for (let j = 0; j <= Math.ceil(len); j++) {
      const t = j / Math.ceil(len)
      for (const w of [-reach, 0, reach]) {
        const px = x + dx * t - (w * dz) / len,
          pz = z + dz * t + (w * dx) / len
        const levels = port(px, pz)
        assert(
          levels.some((a) => Math.abs(a - h - (y - h) * t) < 0.154),
          'Missing deck at ' + [px, pz],
        )
      }
    }
  }
}
for (let i = 0; i <= 28; i++) {
  const t = i / 28
  assert(
    port(-2212 + 14 * t, 601 - 9 * t).some((y) => y > 3.1 && y < 3.94),
    'Ramp to Rue des Bois-Blancs',
  )
}
for (const [x, z, h] of [
  [-2176, 617, 5.8],
  [-2143, 645, 5.8],
  [-2450, 190, 0.71],
]) {
  const hits = port(x, z)
  assert(hits.length && Math.min(...hits) > h, 'Duplicate or missing deck at ' + [x, z])
}

const south = roadHeights(dorez, lambret)
for (let i = 0; i < 360; i++) {
  for (let r of [32.1, 38.4, 45.35]) {
    const a = (i * Math.PI) / 180
    assert(
      south(-953.5 + r * Math.cos(a), 2094 + r * Math.sin(a)).some((y) => y > 0.29),
      'Ring gap at ' + i,
    )
  }
}
assert.equal(mouths.length, 10)
for (const [[x, z], [u, v]] of mouths) {
  for (let i = 0; i <= 20; i++) {
    assert(
      south(x + ((u - x) * i) / 20, z + ((v - z) * i) / 20).some((y) => y > 0.17),
      'Missing connection to Dorez from ' + [u, v],
    )
  }
}
for (const [x, z] of [
  [-1074, 2224],
  [-1081, 2245],
  [-1083, 2266],
  [-926, 2216],
  [-937, 2234],
]) {
  const hits = south(x, z)
  assert(hits.some((y) => y < 0.2) && hits.some((y) => y > 5.7), 'A25 clearance at ' + [x, z])
}
assert(
  south(-1081, 2291).some((y) => y > 5.7),
  'Faubourg des Postes above the railway',
)
assert(
  south(-1077, 2324).some((y) => y > 3 && y < 5),
  'Descending alongside Lillenium',
)
