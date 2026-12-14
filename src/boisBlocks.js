import { quayFront } from './quayBlocks.js'
import { coveredLane } from './coveredLanes.js'
import { BRICK, LIMESTONE, PANE, SIDINGS, tint } from './geometry.js'
import { surveyedBuilding } from './salengroBuildings.js'
import { boisPlots } from './boisPlots.js'

const zinc = 0x444849,
  shell = 0xd6d1c4,
  charcoal = 0x343a41
const types = ['residence', 'atelier', 'terrasses', 'verre', 'lames', 'bandeaux']
const glass = [0x536576, 0x485563, 0x606b74, 0x374554, 0x41515e]
// The long single-storey corner turns in four short facets towards Marx-Dormoy.
function dormoyFront(f, h) {
  const n = Math.max(1, Math.round(f.w / 2.71)),
    dx = f.w / n
  f.face(0, 0.021, 0.05, f.w, h - 0.05, 0x9b6048, BRICK, 0, 0, f.w / 4, h / 4)
  f.box(0, 0.12, 0.151, f.w, 0.27, 0.447, zinc)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx,
      entry = j === Math.floor(n / 2) && f.w > 8
    f.face(x, 0.054, entry ? 0.17 : 0.568, dx - 0.087, entry ? 3.96 : 3.56, glass[j % 5], PANE)
    f.box(x - dx / 2 + 0.064, 0.129, 0.526, 0.112, 0.297, 3.821, charcoal)
    f.face(x, 0.181, 2.943, dx, 0.109, zinc)
    f.face(x, 0.168, 5.27, dx - 0.23, 1.026, glass[(j + 2) % 5], PANE)
    if (entry) {
      f.face(x, 0.159, 0.137, 0.109, 2.97, shell)
      f.box(x, 0.648, 3.473, dx + 0.189, 1.462, 0.142, zinc)
    }
  }
  for (const y of [4.182, h - 0.267]) f.box(0, 0.144, y, f.w, 0.379, 0.219, shell)
  return true
}
export function boisFront(f, id, h, style, flag) {
  if (quayFront(f, id, h, style)) return true
  if (id === 34394610 && flag !== '1') return dormoyFront(f, h)
  if (!types.includes(style)) return false
  const fin = style === 'lames',
    office = fin || style === 'verre',
    workshop = style === 'atelier'
  const w = f.w,
    levels = Math.max(1, Math.round(h / (office ? 3.74 : workshop ? 5.8 : 3.08)))
  const n = Math.max(1, Math.round(w / (office ? 2.54 : workshop ? 4.96 : 3.61)))
  const dx = w / n,
    dy = (h - 0.34) / levels
  const col = fin
    ? [0x603f33, 0x7a5b47, 0x493833][id % 3]
    : style === 'terrasses'
      ? [0xb95e4d, 0xd8d0bc, 0x7c7670][id % 3]
      : style === 'residence'
        ? [0x9a4e39, 0x99452e, 0xd0be9f][id % 3]
        : workshop
          ? 0x898581
          : 0xd8d6d0
  f.face(
    0,
    0.015,
    0.08,
    w,
    h - 0.08,
    col,
    workshop ? SIDINGS : style === 'residence' ? BRICK : LIMESTONE,
    0,
    0,
    w / 4,
    h / 4,
  )
  f.face(0, 0.041, 0.104, w, 0.41, zinc)
  f.box(0, 0.064, h - 0.153, w + 0.011, 0.194, 0.207, office ? zinc : shell)
  const trim = style === 'residence' ? shell : charcoal
  for (let j = 0; j < levels; j++) {
    const y = 0.185 + dy * j
    const retail = j === 0 && flag === '3'
    if (office || style === 'bandeaux') f.face(0, 0.052, y + dy * 0.125, w, dy * 0.777, zinc)
    if (j && style === 'residence') f.face(0, 0.073, y, w, 0.134, shell)
    for (let i = 0; i < n; i++) {
      const x = dx * (i + 0.5 - n / 2),
        entry = j === 0 && (retail || i === id % n) && w > 4
      const paneW =
        dx * (entry ? 0.919 : office ? 0.881 : style === 'bandeaux' ? 0.914 : workshop ? 0.854 : 0.632)
      const paneH = dy * (entry ? 0.854 : office ? 0.75 : workshop ? 0.46 : 0.619)
      const sill = entry ? y : y + dy * (workshop ? 0.408 : office ? 0.136 : 0.231)
      const frame = entry || office ? charcoal : trim
      f.face(x, 0.086, sill - 0.083, paneW + 0.159, paneH + 0.146, frame)
      f.face(x, 0.105, sill, paneW, paneH, glass[(id + j * 2 + i) % 5], PANE)
      f.face(x, 0.129, sill, 0.054, paneH, frame)
      if (workshop || entry || style === 'residence')
        f.face(x, 0.134, sill + paneH * 0.706, paneW, 0.071, frame)
      if (entry) {
        f.box(x, 0.275, y + dy * 0.899, dx, 0.651, 0.134, trim)
        f.face(x + 0.147, 0.147, y + 0.842, 0.043, 0.395, shell)
      }
      if (fin) {
        for (let k = 0; k < 3; k++) {
          const u = x + dx * (k / 3 - 0.427)
          const depth = 0.256 + 0.154 * Math.cos(i + j * 0.5)
          f.face(u, 0.175, y, 0.079, dy, tint(col, 1.2))
          f.b.quad(
            f.p(u, y, 0.178),
            f.p(u + 0.1, y, depth + 0.139),
            f.p(u + 0.1, y + dy, depth + 0.139),
            f.p(u, y + dy, 0.178),
            col,
          )
        }
      } else if (j > 0 && style === 'terrasses' && (i + id) % 3 !== 1 && flag !== '1') {
        f.box(x, 0.481, y - 0.113, dx, 0.998, 0.167, shell)
        f.face(x, 0.96, y, dx - 0.09, 0.876, 0x68767b, PANE)
        f.face(x, 0.985, y + 0.901, dx, 0.064, zinc)
        f.face(x - dx / 2 + 0.071, 0.985, y, 0.068, 0.926, shell)
      } else if (style === 'residence') {
        f.face(x, 0.157, sill - 0.161, paneW + 0.254, 0.192, shell)
        if ((i + id) % 4 === 0) f.face(x, 0.161, sill + paneH * 0.69, paneW, paneH * 0.31, 0x98968a)
      }
    }
  }
  return true
}

// Sorted by 130 m east-west strips, then by northing for visibility culling.
export const boisBlocks = []
for (let i = 0; i < boisPlots.length; i += 31) {
  const group = boisPlots.slice(i, i + 31)
  boisBlocks.push((b) => {
    for (const row of group) surveyedBuilding(b, row, boisFront, coveredLane(b, row))
  })
}
