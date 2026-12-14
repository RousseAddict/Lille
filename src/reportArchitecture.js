import { ZINC, PANEL, CURTAIN, FLAGS } from './geometry.js'
import { cap } from './pavilions.js'
import { street } from './downtown.js'
import { modules, joinery } from './frontage.js'
import { infillPlots } from './infillPlots.js'
import { reportedPlots } from './reportedPlots.js'

const plots = [...reportedPlots, ...infillPlots]

export const trim = 0xe6deca,
  lead = 0x3a4249,
  slate = 0x525962

// Keep the surveying rings together. Courtyard normals face the opposite way to the shell.
export function buildings(b, kinds, face, top = 0x999793) {
  for (const [id, h, kind, ...rings] of plots) {
    if (!kinds.includes(kind)) continue
    cap(b, rings, h, top)
    for (const [court, ring] of rings.entries()) {
      if (court) cap(b, [ring], 0.065, 0xb9ad97, FLAGS)
      for (const [index, p] of ring.entries()) {
        const f = street(b, p, ring[(index + 1) % ring.length])
        face(f, h, kind, court, id, index)
      }
    }
  }
}
export function bays(f, h, style, col, seed, base = 0, count = 0) {
  const w = f.w,
    [n, levels] = modules(w, h - base, style)
  if (w < 1.52) f.face(0, 0, base, w, h - base, col, PANEL)
  else {
    f.face(0, 0, base, w, h - base, col, style, 0, 0, n, count || levels)
    joinery(f, w, h - base, style, n, count || levels, seed, false, base)
  }
  f.box(0, 0.01, h - 0.14, w + 0.05, 0.34, 0.31, trim)
}
export function lobby(f, h, colour = lead) {
  const n = Math.max(1, Math.round(f.w / 2))
  f.face(0, 0, 0, f.w, h, 0x57717c, CURTAIN, 0, 0, n, 2)
  f.box(0, 0.09, h - 0.54, f.w, 0.43, 0.55, colour)
  for (let j = 0; j < n; j += 2) f.box(f.w * (j / n - 0.5), 0.093, 0.08, 0.17, 0.34, h - 0.32, colour)
  if (f.w < 10) return
  f.box(0, 0.73, h - 0.8, 5.72, 1.76, 0.14, colour)
  f.face(0, 0.17, 0.15, 3.88, h - 0.98, 0x405967, CURTAIN, 0, 0, 4, 1)
  for (let s of [-1, 1]) f.box(0.21 * s, 0.23, 1.09, 0.046, 0.115, 0.78, trim)
}
export function vents(f, x, z, h, n) {
  f.box(x, z, h, n * 1.62 + 0.5, 2.08, 1.22, 0xb0aaa0, PANEL)
  for (let j = 0; j < n; j++) {
    const u = x + 1.62 * (j + 0.5 - n / 2)
    f.round(u, z, h + 1.22, 0.65, 0.12, lead, 0.65, 12)
    for (let k = -3; k <= 3; k++) f.slab(u, z + k * 0.15, h + 1.35, 1.24 - k * k * 0.047, 0.056, 0x929696)
  }
}
export function ridge(b, a, c, h, d, rise, col = slate, kind = ZINC) {
  const f = street(b, a, c)
  f.box(0, 0, h - 0.025, f.w, d, rise, col, kind, Math.max(0.1, f.w - d * 0.6), 0.09)
  f.box(0, 0, h + rise - 0.04, Math.max(0.15, f.w - d * 0.6), 0.25, 0.125, lead)
  return f
}
