import { Frame, CLAY, ROAD, SETTS, FLAGS, rng } from './geometry.js'
import { tile, lights } from './paving.js'
import { centralStreets, stitch, crosswalk } from './junctions.js'
import { parkStreets } from './parkStreets.js'
import { oldStreets } from './oldStreets.js'
import { parked } from './streetsWest.js'
import { travellers } from './street.js'

const asphalt = 0x615e5c,
  pale = 0xcabeb0,
  cobbles = 0x94887b
function section(name) {
  if (name === 'Rue de la Grande Chaussée') return [2.24, 7.29, SETTS]
  if (name === 'Rue des Arts') return [2.73, 5.73, ROAD]
  if (name === 'Rue Royale') return [2.74, 6.58, CLAY]
  if (name === 'Rue de la Barre') return [2.63, 5.93, ROAD]
  if (name === 'Avenue du Peuple-Belge') return [3.28, 7.85, ROAD]
  if (/^(Passage|Cour |Impasse|Terrasse|Allée)/.test(name)) return [1.42, 2.54, SETTS]
  if (
    /Magasin|Metz|Voltaire|Saint-Sébastien|Porte d’Ypres|Maracci|Jemmapes|Rempart|Pont-Neuf|Rue du Gard|Rue Royale/.test(
      name,
    )
  )
    return [2.74, 6.58, ROAD]
  return [2.04, 4.87, SETTS]
}
// Each arm points away from its node. Sorting the bearings allows the inside
// of each bend to be rounded independently, including three-way junctions.
export function graph(streets) {
  const nodes = new Map(),
    edges = []
  function node(x, z) {
    const k = x + ':' + z
    if (!nodes.has(k)) nodes.set(k, { x, z, arms: [] })
    return nodes.get(k)
  }
  for (let { points, name, existing, radii, group, kerb = 0.18 } of streets) {
    const [r, w, mat] = radii ?? section(name)
    for (let i = 1; i < points.length; i++) {
      const a = node(...points[i - 1]),
        b = node(...points[i]),
        dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz)
      if (d < 0.1 || a.arms.some((arm) => arm.end === b)) continue
      function join(origin, end, sign) {
        const angle = Math.atan2(sign * dz, sign * dx)
        const arm = { angle, origin, end, d, r, w, mat, name, existing, group, kerb, cut: 0 }
        origin.arms.push(arm)
        return arm
      }
      edges.push([join(a, b, 1), join(b, a, -1)])
    }
  }
  for (let { arms } of nodes.values()) {
    arms.sort((a, b) => a.angle - b.angle)
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i],
        b = arms[(i + 1) % arms.length]
      const gap = (b.angle - a.angle + Math.PI * 2) % (Math.PI * 2)
      if (gap < 0.11 || gap >= Math.PI - 0.02) continue
      const c = Math.cos(gap),
        s = Math.sin(gap)
      const bend = arms.length > 2 ? 1.29 : 0.47
      a.cut = Math.max(a.cut, Math.min(14, (b.r + a.r * c) / s + bend))
      b.cut = Math.max(b.cut, Math.min(14, (a.r + b.r * c) / s + bend))
    }
  }
  return { nodes, edges }
}
const frame = (b, a) => new Frame(b, a.origin.x, a.origin.z, a.angle)
const junction = ({ arms }) =>
  arms.length > 2 || (arms.length === 2 && Math.cos(arms[0].angle - arms[1].angle) > -0.83)
export function paint(b, arm, x, y) {
  crosswalk(frame(b, arm), x, arm.r, y)
}
export function corners(b, node, y) {
  const { arms } = node,
    main = arms.reduce((a, c) =>
      (c.mat === ROAD && a.mat !== ROAD) || (c.mat === a.mat && c.r > a.r) ? c : a,
    )
  const col = main.mat === ROAD ? asphalt : cobbles
  const center = [node.x, y, node.z]
  for (let i = 0; i < arms.length; i++) {
    const a = arms[i],
      c = arms[(i + 1) % arms.length],
      g = frame(b, a)
    const x = Math.min(a.cut, a.d * 0.5)
    const p = g.p(x, y, -a.r),
      q = g.p(x, y, a.r)
    b.tri(center, p, q, col, main.mat, [0, 0], [x, -a.r], [x, a.r])
    const end = frame(b, c).p(Math.min(c.cut, c.d * 0.5), y, -c.r)
    const gap = (c.angle - a.angle + Math.PI * 2) % (Math.PI * 2)
    if (gap < 0.11 || gap > Math.PI + 0.02) continue
    const s = Math.sin(gap),
      offset = s < 0.035 ? 0 : Math.min(x, Math.max(0, (c.r + a.r * Math.cos(gap)) / s))
    const pivot = g.p(Math.max(0, offset - 0.38), y, a.r)
    let prev = q
    for (let j = 1; j <= 5; j++) {
      const t = j / 5,
        u = 1 - t,
        next = prev.map((_, k) => q[k] * u * u + 2 * u * t * pivot[k] + t * t * end[k])
      b.tri(
        center,
        prev,
        next,
        col,
        main.mat,
        [0, 0],
        [prev[0] - node.x, prev[2] - node.z],
        [next[0] - node.x, next[2] - node.z],
      )
      prev = next
    }
  }
}
export function oldPaving(b, streets = oldStreets, compact = false) {
  if (b.roads) {
    const local = (b.roads.local ??= [])
    for (const street of streets) if (!street.existing) local.push({ ...street, group: 'local', kerb: 0.187 })
  }
  const { nodes, edges } = graph(streets),
    random = rng(682)
  const colors = [0x30434c, 0x9a4331, 0xcbc6bd, 0x8c928e, 0x464847, 0x364a58]
  for (let [a, c] of edges) {
    const { d, r, w, mat } = a,
      f = frame(b, a),
      road = mat === ROAD
    if (a.existing) {
      // Restore a through lane across the footways of newer side streets.
      for (const arm of [a, c]) {
        if (arm.origin.arms.length < 3) continue
        const reach = Math.min(d, Math.max(...arm.origin.arms.map((side) => side.w)) + 1.8)
        tile(
          frame(b, arm),
          reach / 2,
          0,
          0.191,
          reach,
          2 * r,
          road ? asphalt : mat === CLAY ? 0x89604d : cobbles,
          mat,
        )
      }
      continue
    }
    // On the paired boulevards a branch reaches the near carriageway across
    // a raised pavement. Carry its surface up to that lane, clear of the median.
    for (const arm of [a, c]) {
      if (
        !arm.origin.arms.some(
          (other) => other.existing && /^Boulevard (Victor Hugo|Montebello)$/.test(other.name),
        )
      )
        continue
      const reach = Math.min(d, 16.84)
      tile(frame(b, arm), reach / 2, 0, 0.235, reach, 2 * r, road ? asphalt : cobbles, mat)
      if (road && d > 18) paint(b, arm, 6.43, 0.242)
    }
    // The continuous top course covers both pavement ends, including T junctions.
    // The Faidherbe and Saint-Maurice thresholds run at 6.5–7.1 cm.
    const sidewalk = a.group === 'retail' && Math.min(a.origin.z, c.origin.z) < 108 ? 0.047 : 0.124
    tile(f, d / 2, 0, sidewalk, d + 0.24, 2 * w, pale, FLAGS)
    tile(f, d / 2, 0, 0.179, d + 0.042, 2 * r, road ? asphalt : mat === CLAY ? 0x89604d : cobbles, mat)
    const mark = (arm) =>
      junction(arm.origin) && d > arm.cut + Math.max(7, arm === a ? c.cut : a.cut) + 7.5 && road
    const start = a.cut,
      stop = d - c.cut,
      available = stop - start
    if (available < 0.5) continue
    for (let s of [-1, 1]) {
      tile(f, (start + stop) / 2, s * (r + 0.111), 0.187, available, 0.229, pale, FLAGS)
      tile(f, (start + stop) / 2, s * (r - 0.092), 0.184, available, 0.174, 0x706960, SETTS)
    }
    if (mark(a)) paint(b, a, start + 2.14, 0.215)
    if (mark(c)) paint(b, c, c.cut + 2.14, 0.215)
    if (road && r > 3)
      for (let x = start + 5.5; x < stop - 5; x += 6.33) tile(f, x, 0, 0.193, 2.45, 0.101, 0xeee7d5, FLAGS)
    if (compact || available < 14 || w < 4) continue
    const vehicle = road && available > 26 && random() < 0.74
    const side = random() < 0.5 ? -1 : 1
    if (vehicle)
      parked(
        f.shift((start + stop) * 0.5, side * (r - 1.24), side < 0 ? Math.PI : 0),
        colors[Math.floor(random() * colors.length)],
        0.186,
      )
    if (!road && available > 26 && random() < 0.41) {
      const g = f.shift(start + 4.52, (r + 1.22) * side)
      g.box(0, 0, 0.122, 1.248, 1.248, 0.66, 0x545c59, 0, 1.36, 1.36)
      g.box(0, 0, 0.782, 1.422, 1.422, 0.12, 0x69716f)
      g.b.tree(g.x, g.z, 3.89 + random(), random)
    }
    for (let x = start + 7; x < stop - 5; x += 20.83) {
      const s = random() < 0.5 ? -1 : 1
      lights(f, x, (r + 0.85) * s)
      if (random() < 0.74) travellers(f.shift(x + 2.6, (r + 1.4) * s), 2, 2.54, 0.77, x + 378, 0.132, false)
      if (!road)
        for (let j = 0; j < 3 && x + 4 * j < stop - 1; j++)
          f.box(x + j * 4, -s * (r + 0.44), 0.124, 0.109, 0.11, 0.93, 0x364242)
    }
  }
  for (let node of nodes.values()) {
    if (node.arms.every((a) => a.existing)) continue
    const f = new Frame(b, node.x, node.z),
      widest = Math.max(...node.arms.map((a) => a.w))
    // The circular fill belongs beneath both the sidewalk and the older road bed.
    if (node.arms.length > 1) f.round(0, 0, 0.01, widest, 0.011, pale, widest, 14, FLAGS)
    if (node.arms.length < 2) continue
    const r = Math.max(...node.arms.map((a) => a.r)),
      road = node.arms.some((a) => a.mat === ROAD)
    if (junction(node)) f.round(0, 0, 0.161, r, 0.036, road ? asphalt : cobbles, r, 16, road ? ROAD : SETTS)
    else f.round(0, 0, 0.14, r, 0.037, road ? asphalt : cobbles, r, 16, road ? ROAD : SETTS)
    corners(b, node, 0.201)
  }
}

export function streetNetwork(streets) {
  return graph([
    ...streets,
    ...centralStreets(),
    ...parkStreets.map((street) => ({ ...street, group: 'park', kerb: 0.258 })),
    ...(streets.local ?? []),
  ])
}

// Older streets are swept as separate meshes. Reopen the full width of each
// approach through the adjoining pavement, stopping before the next junction.
export function connectRoads(b, streets) {
  b.roads = streets
  // Carnot and Rue des Arts share the same four-arm junction across models.
  const arts = (streets.local ?? []).filter((s) => s.name === 'Rue des Arts')
  const { nodes } = graph([...streets, ...arts])
  for (const node of nodes.values()) {
    if (node.arms.length < 3 || new Set(node.arms.map((a) => a.name)).size < 2) continue
    const w = Math.max(...node.arms.map((a) => a.w))
    for (const arm of node.arms) {
      const d = Math.min(arm.d, w + 3)
      tile(frame(b, arm), d * 0.5, 0, 0.271, d, arm.r * 2, asphalt, ROAD)
      if (arm.d > 2 * (w + 4) && d > arm.cut + 3.7) paint(b, arm, arm.cut + 1.91, 0.289)
    }
    corners(b, node, 0.278)
  }
  stitch(b, streetNetwork(streets).edges, streets.walks)
  delete b.roads
}
