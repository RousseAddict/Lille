import { axes } from './streetAxes.js'
import { normalize } from './viewpointSearch.js'

// Accents, apostrophes and hyphens differ between the BAN and IGN street lists.
export const roadKey = (name) => normalize(name).replaceAll(' ', '')
const roads = new Map()
for (const [name, lines] of axes) {
  const key = roadKey(name)
  if (!roads.has(key)) roads.set(key, [])
  roads.get(key).push(...lines)
}

export function onRoad(name, x, z, radius = 40) {
  let best
  for (const line of roads.get(roadKey(name)) || []) {
    for (let i = 3; i < line.length; i += 2) {
      const a = line[i - 2], b = line[i - 1]
      const dx = line[i] - a, dz = line[i + 1] - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      const u = a + t * dx, v = b + t * dz
      const distance = Math.hypot(u - x, v - z)
      if (distance >= radius) continue
      radius = distance
      best = { x: u, z: v, distance, angle: Math.atan2(dx, dz) }
    }
  }
  return best
}

export function addressView({ name, number, x, z }, aspect) {
  const road = onRoad(name, x, z)
  const portrait = Math.min(1, Math.max(0, 1.1 - aspect))
  if (!number || !road || road.distance > 28 || road.distance < 1.5) {
    // Courtyards and unmatched lanes are safer to approach over the rooftops.
    const d = number ? 76 : 170
    return { x, z, y: 2, d: d * (1 + portrait * 0.42), pitch: number ? 1.22 : 0.91, angle: road?.angle ?? 0 }
  }

  // Stay over the street. On a narrow lane, look diagonally along it instead
  // of backing the eye through the opposite row of houses.
  const along = Math.sqrt(Math.max(0, (15 + 7 * portrait) ** 2 - road.distance ** 2))
  let eye = road
  if (along > 0) {
    const dx = along * Math.sin(road.angle), dz = along * Math.cos(road.angle)
    for (const side of [1, -1]) {
      const candidate = onRoad(name, road.x + side * dx, road.z + side * dz, 4)
      if (candidate && Math.hypot(candidate.x - x, candidate.z - z) > 10) {
        eye = candidate
        break
      }
    }
  }
  const horizontal = Math.hypot(eye.x - x, eye.z - z)
  const rise = Math.max(5, 15 - horizontal)
  return {
    x, z, y: 4.8,
    d: Math.hypot(horizontal, rise),
    pitch: Math.atan2(rise, horizontal),
    angle: Math.atan2(eye.x - x, eye.z - z),
  }
}
