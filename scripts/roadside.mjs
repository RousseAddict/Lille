// Sample kerbside positions once, while the building mask is available. Keep
// junction approaches, dropped kerbs and edges of adjacent streets clear.
import { perimeterStreets, distanceToAxis, nearbyAxes } from '../src/perimeterStreets.js'
import { ROAD, rng } from '../src/geometry.js'

import { districts } from '../src/districts.js'
import { streetNetwork } from '../src/crossings.js'

// Build a separate planting mask at the actual widths used by the renderer.
// It includes older boulevards whose centre lines differ from the current survey.
export function roadMask(pixel, built) {
  const roads = []
  for (const _ of districts(roads)) {
    /* collect the road descriptors */
  }
  const mask = new Uint8Array(built.length)
  for (const [arm] of streetNetwork(roads).edges) {
    const {
      origin: { x, z },
      end: { x: u, z: v },
      d,
      r,
    } = arm
    const line = { x, z, dx: u - x, dz: v - z, l: d * d }
    const buffer = r + 0.87
    for (let a = Math.floor(Math.min(x, u) - buffer); a <= Math.ceil(Math.max(x, u) + buffer); a++)
      for (let b = Math.floor(Math.min(z, v) - buffer); b <= Math.ceil(Math.max(z, v) + buffer); b++)
        if (distanceToAxis(a + 0.5, b + 0.5, line) < buffer) mask[pixel(a, b)] = 1
  }
  return (x, z) =>
    mask[pixel(x, z)] || nearbyAxes(x, z).some((line) => distanceToAxis(x, z, line) < line.radius + 0.5)
}
export function roadside(occupied, emit) {
  const random = rng(19238)
  const taken = new Set()
  let count = 0
  for (const {
    points,
    radii: [radius, paved, material],
  } of perimeterStreets) {
    if (material !== ROAD || radius > 4 || paved - radius < 3) continue
    for (let j = 1; j < points.length; j++) {
      const [x, z] = points[j - 1],
        [u, v] = points[j]
      if (x < 1460 || x > 3380 || z < -277 || z > 1820) continue
      const dx = u - x,
        dz = v - z,
        d = Math.hypot(dx, dz),
        c = dx / d,
        s = dz / d
      for (let t = 12; t < d - 11; t += 9.27) {
        const side = random() < 0.5 ? -1 : 1
        const kind = Math.floor(random() * 6)
        const car = kind < 3
        const offset = (radius + (car ? 1.377 : kind === 4 ? 2.39 : 0.86)) * side
        const a = x + t * c - s * offset,
          b = z + t * s + c * offset
        if (
          (a > 1590 && a < 1717 && b > 5 && b < 103) ||
          (a > 1697 && a < 1768 && b > 285 && b < 376) ||
          (a > 1831 && a < 1900 && b > 421 && b < 527) ||
          (a > 1977 && a < 2251 && b > 883 && b < 1190)
        )
          continue
        const segs = nearbyAxes(a, b)
        const blocked = (X, Z) =>
          occupied(X, Z) || segs.some((l) => distanceToAxis(X, Z, l) < l.radius + 0.21)
        let clear = true
        for (let m of car ? [-2.37, -1.25, 0, 1.25, 2.37] : [-0.47, 0, 0.47])
          for (let n of car ? [-1.06, 0, 1.06] : [-0.43, 0, 0.43])
            if (blocked(a + m * c - n * s, b + m * s + n * c)) clear = false
        if (!clear) continue
        const key = Math.round(a / 4) * 2048 + Math.round(b / 4)
        if (taken.has(key)) continue
        for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) taken.add(key + i * 2048 + k)
        emit(a, b, Math.atan2(dz, dx) + (side > 0 ? Math.PI : 0), kind)
        count++
      }
    }
  }
  console.log(count, 'kerbside sites')
}
