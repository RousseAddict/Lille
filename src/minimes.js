import { Frame, BRICK, SLATE, ZINC, ROOFLIGHT, PANE, beam } from './geometry.js'
import { dormer, street } from './downtown.js'
import { sash, archHead } from './stonework.js'

const cream = 0xeee4ca,
  buff = 0xc6b8a1,
  slate = 0x545762,
  brick = 0xa5523c,
  iron = 0x38414a

// The long residential slab looks directly over the quay. The cloister
// sits a block behind the lower houses beyond Rue Saint-Martin.
export function residenceWault(b) {
  const f = street(b, [-736.8, -122.4], [-684, -86.2])
  const w = f.w
  f.box(0, -6.54, 0, w, 13.08, 31.47, 0xdbd4c3)
  f.box(0, -6.54, 31.45, w + 0.51, 13.62, 0.31, 0x797776, ZINC)
  for (const side of [-1, 1]) {
    const g = f.shift(0, (side - 1) * 6.54, side === 1 ? 0 : Math.PI)
    for (let i = 0; i < 21; i++) {
      const x = ((i - 10) * w) / 21
      if (i === 2 || i === 18) {
        g.box(x, 0.14, 0.15, w / 21, 0.36, 31.62, 0x843928, BRICK)
        f.box(x, -6.54, 31.71, 5.64, 6.47, 1.39, buff)
        f.box(x, -6.54, 33.08, 5.88, 6.7, 0.17, slate)
        continue
      }
      for (let k = 0; k < 10; k++) {
        const y = 0.22 + k * 3.1
        const balcony = k > 0 && i % 5 === 1
        sash(g, x, 0.05, y + 0.69, 2.32, 1.96, iron, cream, 3, 1)
        g.box(x, balcony ? 0.46 : 0.15, y + 0.58, 2.61, balcony ? 1.21 : 0.43, 0.11, cream)
        if (balcony) {
          g.face(x, 1.07, y + 0.65, 2.56, 0.75, 0x77848a, PANE)
          g.box(x, 1.08, y + 1.38, 2.56, 0.07, 0.05, iron)
        }
      }
    }
    const end = f.shift((side * w) / 2, -6.54, (-side * Math.PI) / 2)
    end.face(0, 0.034, 0.25, 6.91, 31.22, 0x934936, BRICK, 0, 0, 1.38, 6.25)
    for (let k = 0; k < 10; k++)
      for (const x of [-4.8, 4.8]) sash(end, x, 0.082, 0.79 + k * 3.1, 1.66, 2, iron, cream, 2, 1)
  }
}

export function minimes(b) {
  const f = new Frame(b, -595.07, -108.24, -0.153)
  function wing(g, w, d, n) {
    g.box(0, -d / 2, 0, w, d, 12.32, brick, BRICK)
    g.box(0, -d / 2, 12.3, w + 0.36, d + 0.45, 5.78, slate, SLATE, w - 6, 0.15)
    for (let y of [0.57, 5.94, 11.91, 12.16]) g.box(0, 0.1, y, w + 0.24, 0.47, 0.22, cream)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      for (let j = 0; j < 2; j++) {
        const y = 1.04 + j * 5.51
        sash(g, x, 0.05, y, 1.91, 3.29, iron, cream, 4, 6)
        archHead(g, x, 0.077, y + 3.29, 0.955, 0.61, 0.19, cream, iron, 0.16, 9)
        for (const s of [-1, 1]) g.box(x + s * 1.051, 0.11, y, 0.21, 0.21, 3.33, buff)
        g.box(x, 0.17, y - 0.17, 2.53, 0.42, 0.19, cream)
      }
      if (i % 2 === 0) dormer(g, x, 12.4, 1.53, true)
    }
  }
  wing(f.shift(0, 21.93), 40.9, 10.12, 12)
  wing(f.shift(-0.34, -17.81, Math.PI), 40.1, 7.04, 12)
  for (const s of [-1, 1]) wing(f.shift(s * 20.44, -1.32, (-s * Math.PI) / 2), 43.4, 9.11, 13)
  // The canopy is a glazed pyramid with four fans of steel glazing bars.
  const c = f.shift(0, 0.45)
  c.box(0, 0, 0, 23.38, 23.42, 13.65, cream)
  for (let i = 0; i < 4; i++) {
    const g = c.shift(0, 0, (i * Math.PI) / 2)
    const apex = [0, 17.63, 0]
    for (let j = -8; j < 8; j++) {
      const x = j * 1.47
      g.b.tri(g.p(x, 13.62, 11.76), g.p(x + 1.47, 13.62, 11.76), g.p(...apex), 0xa4b8c0, ROOFLIGHT)
      beam(g, [x, 13.69, 11.76], apex, 0.079, cream)
    }
    for (let k = 1; k < 8; k++) g.box(0, k * 1.47, 17.63 - 0.5 * k, k * 2.94, 0.064, 0.071, buff)
  }
  for (let s of [-1, 1]) {
    const g = f.shift(s * 11.92, -20, Math.PI)
    wing(g, 6, 16, 2)
    g.box(0, 7.7, 0, 6, 15.58, 12.31, brick, BRICK)
    g.box(0, 7.7, 12.29, 6.41, 15.6, 4.46, slate, SLATE, 0.09, 15.49)
  }
  const p = f.shift(0, -35.04, Math.PI)
  p.box(0, 0, 0, 18, 0.78, 5.7, brick, BRICK)
  for (let x of [-8, -3, 3, 8]) p.box(x, 0.27, 0, 0.55, 1.12, 6.23, cream)
  p.face(0, 0.42, 0, 5.46, 4.22, iron)
  archHead(p, 0, 0.47, 4.2, 2.71, 1.43, 0.42, cream, iron, 0.47)
}
