import assert from 'node:assert/strict'
import { Batch, LETTERS, ROAD, SOIL, TREE } from '../src/geometry.js'
import { dedicated } from '../src/extension.js'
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
for (const [id, , , ...rings] of reportedPlots) {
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
