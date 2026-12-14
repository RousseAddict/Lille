import assert from 'node:assert/strict'
import { Batch, CURTAIN, LETTERS, PANE, ROAD, SLATE, SOIL, TREE, ZINC } from '../src/geometry.js'
import { dedicated } from '../src/extension.js'
import { infillPlots } from '../src/infillPlots.js'
import { bethanie, arcuriales } from '../src/niquet.js'
import { courmont, arts, aiglon } from '../src/residences.js'
import { edilys, saintJean, catel } from '../src/stationsHomes.js'
import { reportedPlots } from '../src/reportedPlots.js'
import { carnot, comtesse, lineRenaud } from '../src/carnotComtesse.js'
import { morisson, amiens, molinel, postes, fenelon } from '../src/centreReports.js'
import { ekla } from '../src/ekla.js'
import { hallesCentrales } from '../src/hallesCentrales.js'
import { pasteur, pasteurBridge } from '../src/pasteur.js'
import { centralLanes } from '../src/centralLanes.js'
import { perimeterStreets } from '../src/perimeterStreets.js'

// Replacement shells cannot share a lot with a generated roof. The outer ring
// faces out and each inner ring must carry its windows into the courtyard.
for (const [id, , , ...rings] of [...reportedPlots, ...infillPlots]) {
  assert.equal(dedicated.filter((n) => n === id).length, 1)
  rings.forEach((r, i) => {
    const area = r.reduce(
      (a, [x, z], j) => a + x * r[(j + 1) % r.length][1] - z * r[(j + 1) % r.length][0],
      0,
    )
    assert(i ? area > 0 : area < 0, 'Reversed ring on ' + id)
  })
}

function geometry(draw) {
  const b = new Batch()
  draw(b)
  const mesh = b.finish()
  assert(mesh.positions.every(Number.isFinite) && mesh.coords.every(Number.isFinite), draw.name)
  return mesh
}
for (const [model, minHeight, kinds] of [
  [bethanie, 17, [PANE, SLATE, LETTERS]],
  [arcuriales, 32, [CURTAIN, TREE, LETTERS]],
  [courmont, 18, [PANE, ZINC, LETTERS]],
  [arts, 18, [PANE, ZINC, CURTAIN]],
  [aiglon, 19, [PANE, CURTAIN, LETTERS]],
  [edilys, 16, [PANE, SLATE, TREE, LETTERS]],
  [saintJean, 20, [PANE, ZINC, TREE, LETTERS]],
  [catel, 22, [PANE, CURTAIN, LETTERS]],
  [carnot, 20, [ROAD, LETTERS]],
  [lineRenaud, 7, [TREE, SOIL]],
  [comtesse, 27, [LETTERS]],
  [morisson, 29, []],
  [amiens, 21, [LETTERS]],
  [molinel, 22, [LETTERS]],
  [postes, 30, [LETTERS]],
  [fenelon, 21, [TREE, LETTERS]],
  [ekla, 56, [TREE, LETTERS]],
  [hallesCentrales, 13, [ROAD, LETTERS]],
]) {
  const { positions: p, colors: c } = geometry(model)
  assert(
    p.some((y, i) => i % 3 === 1 && y > minHeight),
    model.name + ' skyline',
  )
  for (const k of kinds)
    assert(
      c.some((v, i) => i % 4 === 3 && v === k),
      model.name + ' missing material ' + k,
    )
}

// Roof ridges may extend past the wall even with a correct footprint. Check
// the actual triangles over the centre of the garden and near both wings.
const garden = geometry(edilys)
for (const [x, z] of [
  [-855.21, 779.44],
  [-857.74, 781.05],
  [-852.68, 777.83],
]) {
  const { positions: p, indices: t } = garden
  function side(a, b) {
    return (p[b] - p[a]) * (z - p[a + 2]) - (p[b + 2] - p[a + 2]) * (x - p[a])
  }
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i] * 3,
      b = t[i + 1] * 3,
      c = t[i + 2] * 3
    if (Math.max(p[a + 1], p[b + 1], p[c + 1]) < 12.4) continue
    const edges = [side(a, b), side(b, c), side(c, a)]
    if (Math.abs(edges[0] + edges[1] + edges[2]) < 1e-6) continue
    assert(Math.min(...edges) < 0 && Math.max(...edges) > 0, 'Édilys courtyard covered by roof')
  }
}

// The two Saint-Jean pins face opposite elevations. Require modeled panes on both.
const jean = geometry(saintJean)
for (const [x, z] of [
  [-932.3, 835.85],
  [-943.85, 852.65],
]) {
  assert(
    jean.positions.some(
      (v, i) =>
        i % 3 === 0 &&
        jean.colors[(4 * i) / 3 + 3] === PANE &&
        jean.positions[i + 1] > 5 &&
        Math.hypot(v - x, jean.positions[i + 2] - z) < 2.4,
    ),
    'Missing Saint-Jean windows',
  )
}

// Both arms at the pin must be paved exactly once.
const street = [...centralLanes, ...perimeterStreets]
function connects(name, a, b) {
  const points = street
    .filter((s) => s.name === name)
    .flatMap((s) =>
      s.points.slice(1).map((p, i) =>
        [s.points[i], p]
          .map((v) => v.join())
          .sort()
          .join('/'),
      ),
    )
  assert.equal(points.filter((segment) => segment === [a, b].sort().join('/')).length, 1, name)
}
connects('Rue d’Amiens', '18,318', '50,385')
connects('Rue d’Amiens', '50,385', '86,451')
connects('Rue de la Chaude Riviere', '1303,329', '1322,328')
connects('Rue Dumont d’Urville', '1357,185', '1358,186')
geometry(pasteurBridge)
for (const [j, [x, z, y]] of pasteur.slice(1).entries()) {
  const [u, v, h] = pasteur[j]
  assert(Math.abs(y - h) < 0.055 * Math.hypot(u - x, v - z))
  if (z > 305 && z < 520) assert(y - 1.22 > 6, 'Deck over Chaude Rivière and rail corridor')
}
