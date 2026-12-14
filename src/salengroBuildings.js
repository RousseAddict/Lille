import { BRICK, LIMESTONE, SLATE, CLAY, ZINC, PANE, beam } from './geometry.js'
import { street, dormer } from './downtown.js'
import { cap } from './pavilions.js'
import { archHead, sash } from './stonework.js'
import { salengroPlots } from './salengroPlots.js'

const bone = 0xe7dbbf,
  limestone = 0xcbbda6,
  grey = 0x8b8278,
  iron = 0x363a3c,
  dark = 0x323c43,
  blue = 0x4d606b,
  zinc = 0x7b8285,
  clay = 0x995035,
  slate = 0x404852,
  sides = [-1, 1]
const brick = [0x9d513f, 0xb0634a, 0xa2593f, 0xa24b32, 0xb16d54]
const shop = [0x335448, 0x664236, 0x263745, 0x833d35, 0x424645, 0x40525a, 0x9c8151]
const stone = [0xd7c6ab, 0xcfbea2, 0xdfd5bf, 0xd1b196]
const panes = [0x394950, 0x536673, 0x495259, 0x3e4e5a, 0x635f5b, 0x45545d]

// Return a short hip at each end of a roof slope. On the irregular
// courtyard ranges cap the inset by the length of the adjacent returns.
function hip(p, dist) {
  return p.map(([x, z], i) => {
    const [a, b] = p[(i + p.length - 1) % p.length],
      [c, d] = p[(i + 1) % p.length]
    const l = Math.hypot(x - a, z - b),
      r = Math.hypot(c - x, d - z)
    const u = (x - a) / l,
      v = (z - b) / l,
      m = (c - x) / r,
      n = (d - z) / r
    const k = Math.min(dist, l * 0.37, r * 0.37) / Math.max(0.68, 1 + u * m + v * n)
    return [x + (v + n) * k, z - (u + m) * k]
  })
}
function roof(b, rings, h, rise, finish, style) {
  const material = finish === 'tuile' ? CLAY : finish === 'ardoise' ? SLATE : ZINC
  const colour = material === CLAY ? clay : material === SLATE ? slate : zinc
  const profile =
    rise === 0
      ? []
      : style === 'pierre'
        ? [
            [0.82, 0.83],
            [2.34, 1],
          ]
        : [[Math.min(4.16, rise * 1.16), 1]]
  let prev = rings,
    level = h
  for (const [step, k] of profile) {
    const y = h + rise * k
    const next = rings.map((r) => hip(r, step))
    for (const [j, p] of prev.entries())
      for (let i = 0; i < p.length; i++) {
        const ii = (i + 1) % p.length,
          [x, z] = p[i],
          [u, v] = p[ii],
          [a, c] = next[j][i],
          [m, n] = next[j][ii]
        b.quad(
          [x, level, z],
          [u, level, v],
          [m, y, n],
          [a, y, c],
          colour,
          material,
          0,
          0,
          Math.hypot(x - u, z - v) / 5,
          Math.hypot(y - level, a - x, c - z) / 5,
        )
      }
    prev = next
    level = y
  }
  cap(b, prev, level, colour, material)
}

function railing(f, x, z, y, w) {
  f.box(x, z / 2, y - 0.161, w + 0.16, z + 0.17, 0.165, limestone)
  const count = Math.max(2, Math.floor(w / 0.166))
  for (let j = 0; j <= count; j++) f.face(x + w * (j / count - 0.5), z, y, 0.036, 0.799, iron)
  for (let h of [0.082, 0.54, 0.791]) f.face(x, z + 0.011, y + h, w, 0.055, iron)
  for (let s of sides) {
    f.box(x + s * w * 0.399, z * 0.44, y - 0.416, 0.184, z * 0.75, 0.26, grey, 0, 0.249, z * 0.932)
    f.box(x + (s * w) / 2, z / 2, y + 0.781, 0.048, z, 0.062, iron)
  }
}
function groundBay(f, x, w, h, i, id, mode) {
  const retail = mode === 'retail',
    arch = mode === 'arch'
  const frame = retail ? shop[id % shop.length] : limestone
  const glass = panes[(id + i) % panes.length]
  if (retail) {
    const span = w - 0.075,
      door = i === 0
    f.face(x, 0.138, 0.21, span, h - 0.31, frame)
    sash(f, x, 0.166, 0.446, w * 0.85, h - 1.36, glass, frame, door ? 2 : 3, 1)
    f.face(x, 0.209, h - 1.82, w * 0.85, 0.078, frame)
    f.box(x, 0.21, h - 0.86, w, 0.35, 0.56, frame)
    f.box(x, 0.25, h - 0.97, w, 0.421, 0.088, bone)
    if (door) for (let t of sides) f.box(x + 0.12 * t, 0.25, 1.067, 0.041, 0.166, 0.49, 0xc09d5c)
    if ((id + i) % 3 === 0) {
      for (let j = -4; j <= 4; j++) {
        const v = x + (w * j) / 9
        const c = j % 2 ? 0xe2d7bc : frame
        f.b.quad(
          f.p(v - w / 18, h - 1, 0.22),
          f.p(v + w / 18, h - 1, 0.22),
          f.p(v + w / 18, h - 1.41, 1.19),
          f.p(v - w / 18, h - 1.41, 1.19),
          c,
        )
        f.face(v, 1.19, h - 1.57, w / 9, 0.174, c)
      }
    }
    return
  }
  const entry = i === 0
  const width = w * (entry ? 0.667 : 0.544),
    y = entry ? 0.166 : 0.849
  const head = h - (arch ? 1.06 : 0.66)
  f.face(x, 0.092, y, width + 0.29, head - y + 0.14, grey)
  if (entry) {
    f.face(x, 0.124, y, width, head - y, id % 2 ? 0x56362b : 0x3b5048)
    for (let s of sides) {
      const u = x + s * width * 0.246
      f.face(u, 0.142, 0.424, width * 0.39, 0.811, 0x382b26)
      sash(f, u, 0.157, 1.42, width * 0.374, head - 1.61, glass, iron, 2, 3)
      f.box(x + 0.11 * s, 0.204, 1.11, 0.039, 0.118, 0.423, 0xb8975c)
    }
  } else sash(f, x, 0.126, y, width, head - y, glass, iron, 3, 3)
  if (arch) archHead(f, x, 0.153, head, width * 0.5, 0.57, 0.181, bone, dark, 0.153, 10)
  for (let s of sides) f.box(x + s * (width / 2 + 0.103), 0.102, y, 0.18, 0.209, head - y + 0.08, limestone)
  f.box(x, 0.108, y - 0.073, width + 0.49, 0.33, 0.104, bone)
}

// The mansard tenements on the Denain side have horizontal rustication
// and iron galleries. Rue de Rocroy turns in short red-brick bays.
function house(f, id, h, rise, style, shopfront) {
  const w = f.w,
    rich = style === 'pierre' || style === 'rocroy',
    rocroy = style === 'rocroy'
  const g = Math.min(4.56, Math.max(3.54, h * 0.247))
  const n = Math.max(1, Math.round(w / (rich ? 3.15 : 2.881)))
  const dx = (w - 0.403) / n,
    levels = Math.max(1, Math.round((h - g) / (rich ? 3.51 : 3.215))),
    dy = (h - g - 0.41) / levels
  const retail =
    shopfront || (((f.z > 0 && f.z < 563) || id === 34400554 || id === 34400474) && style !== 'ecole')
  const trim = style === 'enduit' ? stone[(id + 1) % 4] : bone
  f.face(0, 0.031, 0.119, w, g - 0.11, limestone, LIMESTONE, 0, 0, w / 5, 1)
  if (rich) for (let y = 0.52; y < g - 0.15; y += 0.43) f.face(0, 0.058, y, w, 0.033, grey)
  for (let s of sides) {
    f.box((w / 2 - 0.146) * s, 0.063, 0.143, 0.292, 0.24, h - 0.17, trim)
    if (rich)
      for (let y = g + 0.187; y < h - 0.41; y += 0.487)
        f.face((w / 2 - 0.251) * s, 0.205, y, 0.502, 0.411, y % 1 > 0.5 ? trim : limestone)
  }
  for (const [y, d, height] of [
    [0.148, 0.23, 0.27],
    [g - 0.23, 0.471, 0.225],
    [g, 0.366, 0.106],
    [h - 0.433, 0.43, 0.141],
    [h - 0.269, 0.71, 0.247],
    [h - 0.018, 0.86, 0.128],
  ])
    f.box(0, 0.096, y, w + 0.095, d, height, y < 0.2 ? grey : trim)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx
    groundBay(f, x, dx, g, i, id, retail ? 'retail' : rich || style === 'maison' ? 'arch' : 'door')
    for (let j = 0; j < levels; j++) {
      const y = g + j * dy + 0.39,
        ww = Math.min(dx * 0.613, 1.82),
        wh = dy * 0.687
      const ornate = rich || style === 'flamand' || style === 'maison'
      const pane = panes[(id + 2 * i + 5 * j) % panes.length]
      f.face(x, 0.061, y - 0.091, ww + 0.426, wh + 0.327, trim)
      f.face(x, 0.085, y - 0.016, ww + 0.078, wh + 0.11, grey)
      sash(f, x, 0.104, y + 0.044, ww, wh - 0.047, pane, id % 3 ? trim : iron, 2, 3)
      for (let s of sides) f.box(x + s * (ww * 0.5 + 0.11), 0.12, y, 0.157, 0.21, wh + 0.057, trim)
      f.box(x, 0.116, y - 0.138, ww + 0.565, 0.393, 0.172, trim)
      if (ornate) {
        const rounded = j === 0 || style === 'flamand' || (rocroy && j === 2)
        if (rounded) archHead(f, x, 0.115, y + wh, ww * 0.5, 0.231, 0.14, trim, pane, 0.144, 8)
        else f.box(x, 0.103, y + wh, ww + 0.553, 0.321, 0.182, trim)
        f.box(x, 0.239, y + wh + (rounded ? 0.137 : 0), 0.232, 0.217, 0.281, trim, 0, 0.325, 0.238)
        if (j === 0 && style !== 'flamand') {
          const top = y + wh + 0.341
          for (let s of sides)
            beam(f, [x + s * ww * 0.685, top, 0.213], [x, top + 0.312, 0.213], 0.101, trim, 0.281)
        }
        if (style === 'flamand' || rocroy) {
          for (let s of sides) f.face(x + s * ww * 0.28, 0.098, y - 0.696, ww * 0.459, 0.39, limestone)
          f.face(x, 0.117, y - 0.642, ww * 0.33, 0.241, 0x9c5139)
        }
      }
      const gallery = rich && (j === 0 || j === levels - 1 || id === 34400554) && (!rocroy || j === 0)
      if (!gallery && (rich || (j === 0 && id % 2 === 0))) railing(f, x, 0.324, y + 0.024, ww + 0.209)
    }
    if (rise >= 2.8 && dx > 1.67 && (rich || i % 2 === id % 2 || n < 3))
      dormer(f, x, h + 0.171, Math.min(1.62, dx * 0.642), rich && !rocroy)
    if (rich)
      for (let k = -1; k <= 1; k++) f.box(x + k * dx * 0.328, 0.184, h - 0.676, 0.167, 0.35, 0.293, limestone)
  }
  for (let j = 0; j < levels; j++) {
    if (rich && (j === 0 || j === levels - 1 || id === 34400554) && (!rocroy || j === 0))
      railing(f, 0, j === 0 ? 1.021 : 0.742, g + j * dy + 0.416, w - 0.19)
    if (j > 0) f.box(0, 0.073, g + j * dy - 0.101, w, 0.284, 0.102, trim)
  }
  if (id === 34400554 && w > 10) {
    for (let s of sides) {
      const x = s * (w / 2 - dx * 0.504)
      f.box(x, 0.552, g, dx - 0.06, 1.193, h - g - 0.21, limestone, LIMESTONE)
      for (let j = 0; j < levels; j++) {
        const y = g + j * dy
        sash(f, x, 1.168, y + 0.338, dx * 0.82, dy - 0.661, panes[j], bone, 3, 3)
        f.box(x, 1.091, y, dx, 0.64, 0.21, bone)
        railing(f, x, 1.447, y + 0.266, dx * 0.915)
      }
      f.box(x, 0.742, h - 0.41, dx + 0.21, 1.82, 0.466, grey)
    }
  }
  if (w > 5.1) {
    f.box(-w * 0.485, 0.246, 0.176, 0.09, 0.087, h - 0.43, grey)
    if (rise > 2) {
      f.box(w * 0.344, -2.35, h + 0.07, 0.78, 0.982, rise + 0.647, brick[id % 5], BRICK)
      f.box(w * 0.344, -2.35, h + rise + 0.684, 0.973, 1.16, 0.129, grey)
      for (let s of sides)
        f.round(w * 0.344 + s * 0.183, -2.35, h + rise + 0.78, 0.117, 0.403, 0x89432f, 0.135, 6)
    }
  }
}

function office(f, id, h, style) {
  const w = f.w,
    fins = style === 'fins',
    hall = style === 'annexe',
    kennedy = style === 'kennedy'
  const n = Math.max(1, Math.round(w / (fins ? 1.261 : hall ? 2.79 : 3.19))),
    dx = w / n
  const ground = fins ? 4.62 : Math.min(4.13, h * 0.35)
  const levels = fins ? 3 : Math.max(1, Math.round((h - ground) / (hall ? 3.63 : 3.02))),
    dy = (h - ground) / levels
  const trim = hall ? bone : fins ? 0xe6e2ce : 0xc6c0b7
  if (fins) f.face(0, 0.062, ground, w, h - ground, 0xd9d1bc, LIMESTONE, 0, 0, w / 5, 1.85)
  f.box(0, 0.19, ground - 0.246, w + 0.126, 0.628, 0.256, trim)
  f.box(0, 0.098, h - 0.182, w + 0.221, 0.527, 0.301, trim)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx
    if (fins) {
      sash(f, x, 0.094, 0.44, dx - 0.14, ground - 1.09, blue, metalColour(i), 2, 2)
      f.box(x - dx / 2, 0.32, ground, 0.146, 0.782, h - ground, bone)
      f.face(x, 0.195, ground - 0.738, dx, 0.454, 0x514f49)
    } else if (kennedy) groundBay(f, x, dx, ground, i, id, 'retail')
    else groundBay(f, x, dx, ground, i, id, hall ? 'arch' : 'door')
    for (let j = 0; j < levels; j++) {
      const y = ground + j * dy,
        shade = panes[(i * 2 + j + id) % panes.length]
      const ww = dx * (fins ? 0.772 : hall ? 0.604 : 0.797)
      const wh = dy * (fins ? 0.648 : hall ? 0.712 : 0.595),
        bottom = y + dy * 0.196
      f.face(x, 0.116, bottom - 0.107, ww + 0.22, wh + 0.216, trim)
      sash(f, x, 0.144, bottom, ww, wh, shade, hall ? bone : iron, fins ? 1 : 3, hall ? 4 : 2)
      f.box(x, 0.179, bottom - 0.133, ww + 0.26, 0.338, 0.128, trim)
      if (hall) archHead(f, x, 0.149, bottom + wh, ww / 2, 0.411, 0.14, bone, dark, 0.14, 8)
      if (kennedy && i % 6 < 2) {
        f.box(x, 0.52, y + 0.023, dx, 1.15, 0.145, limestone)
        f.face(x, 1.102, y + 0.18, dx, 0.786, iron)
        f.face(x, 1.122, y + 0.96, dx, 0.074, bone)
        f.face(x, 1.126, y + 0.17, 0.11, 0.8, trim)
      }
    }
    if (!fins && i % 2 === 0) f.box(x - dx / 2, 0.099, 0.126, 0.261, 0.366, h - 0.15, trim)
  }
  if (fins) {
    f.box(0, 0.31, h - 0.054, w + 0.21, 0.91, 0.171, trim)
    for (let j = 0; j <= n; j += 4) f.box(w / 2 - j * dx, 0.398, 0.18, 0.167, 0.57, ground - 0.07, limestone)
  }
  if (w > 9 && style !== 'annexe') {
    for (let i = 4; i < w - 2; i += 9.37) {
      const t = f.shift(i - w / 2, -2.49)
      t.box(0, 0, h, 0.974, 1.09, 0.759, grey)
      t.box(0, 0, h + 0.73, 1.1, 1.23, 0.098, iron)
      for (let j = -2; j < 3; j++) t.face(0, 0.557, h + 0.37 + j * 0.094, 0.781, 0.048, iron)
    }
  }
}
function metalColour(i) {
  return i % 3 ? 0x7b7870 : 0x8b8780
}

function secondary(f, h, id, style) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 3.49)),
    dx = w / n
  const levels = Math.max(1, Math.round(h / 3.39)),
    dy = h / levels
  const tall = style === 'kennedy' || style === 'annexe' || style === 'ciment'
  f.box(0, 0.026, h - 0.226, w, 0.38, 0.263, limestone)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx,
      ww = Math.min(tall ? 2.13 : 1.59, dx * 0.61)
    for (let j = 0; j < levels; j++) {
      const y = j * dy + 0.235 * dy,
        wh = dy * 0.552
      f.face(x, 0.038, y - 0.096, ww + 0.22, wh + 0.2, bone)
      f.face(x, 0.063, y, ww, wh, panes[(i * 3 + j * 2 + id) % 6], PANE)
      f.face(x, 0.084, y, 0.059, wh, limestone)
      f.face(x, 0.086, y + wh * 0.652, ww, 0.052, limestone)
      if (w > 6 && j % 2 === 1) f.face(x, 0.088, y - 0.145, ww + 0.389, 0.15, grey)
    }
  }
}

// North and south sides of the Molinel corner meet at a chamfer. A zinc
// lantern, curved top floor and three projecting balconies close the angle.
function corner(f, h) {
  const g = f.shift(0, -1.06)
  g.round(0, 0, h - 0.384, 1.835, 1.69, bone, 1.689, 16)
  for (let k = 0; k < 12; k++) {
    const a = g.shift(0, 0, (k * Math.PI) / 6)
    sash(a, 0, 1.728, h - 0.063, 0.574, 1.19, dark, bone, 2, 2)
  }
  for (const [y, r, d, top] of [
    [1.25, 2.01, 0.34, 2.16],
    [1.59, 2.16, 0.692, 1.96],
    [2.27, 1.96, 0.671, 1.46],
    [2.93, 1.46, 0.52, 0.63],
    [3.44, 0.71, 0.35, 0.33],
    [3.77, 0.28, 0.94, 0.052],
  ])
    g.round(0, 0, h + y, r, d, zinc, top, 24, ZINC)
}
export function surveyedBuilding(b, [id, h, rise, style, finish, ...data], customFront, clearances) {
  const rings = data.map(([, ...p]) => p)
  const pastel = style === 'pierre' || style === 'enduit' || style === 'fins'
  const newer = style === 'ciment' || style === 'kennedy'
  const colour =
    style === 'blanche'
      ? 0xe4decf
      : pastel
        ? stone[id % 4]
        : newer
          ? style === 'ciment'
            ? 0xc5bab0
            : 0x996f58
          : brick[id % 5]
  for (const [k, p] of rings.entries()) {
    const flags = data[k][0]
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        c = p[(i + 1) % p.length],
        f = street(b, a, c),
        clearance = k === 0 && clearances?.get(i),
        bottom = clearance || 0.04
      f.face(
        0,
        0,
        bottom,
        f.w,
        h - bottom,
        colour,
        pastel || style === 'ciment' || style === 'blanche' ? LIMESTONE : BRICK,
        0,
        0,
        f.w / 5,
        h / 5,
      )
      if (clearance || flags[i] === '0' || f.w < 1.49) continue
      if (customFront?.(f, id, h, style, flags[i])) continue
      if (style === 'garage') {
        if (f.w < 4.36 && (flags[i] === '2' || (id === 34407428 && f.z < -1103))) {
          const width = Math.min(2.69, f.w - 0.313)
          f.face(0, 0.03, 0.152, width, 2.34, iron)
          for (let k = 0; k < 13; k++)
            f.face(0, 0.063, 0.199 + k * 0.17, width - 0.146, 0.158, shop[id % shop.length])
          f.box(0, 0.088, 2.48, width + 0.228, 0.277, 0.178, limestone)
          f.box(0, 0.111, 1.135, 0.219, 0.065, 0.055, bone)
        }
        f.box(0, 0.063, h - 0.149, f.w + 0.14, 0.38, 0.171, zinc)
      } else if (id === 34400492 && flags[i] === '2') thirteen(f)
      else if (flags[i] === '1' || h < 6.6 || f.w < 2.37 || style === 'cour') secondary(f, h, id, style)
      else if (newer || style === 'annexe' || style === 'fins') office(f, id, h, style)
      else house(f, id, h, rise, style, flags[i] === '3')
      if (id === 34400096 && f.w < 3.42) corner(f, h)
    }
  }
  roof(b, rings, h, rise, finish, style)
}
export function salengroBuildings(b) {
  for (const lot of salengroPlots) surveyedBuilding(b, lot)
}

// No. 13 has two unequal bays. The projecting oriel and its pediment
// sit to the left of a recessed blue door and two wrought-iron balconies.
function thirteen(f) {
  const w = f.w,
    oriel = -w * 0.22,
    door = w * 0.196
  f.face(0, 0.031, 0.08, w, 17.92, 0xd8c9aa, LIMESTONE, 0, 0, w / 4, 4.5)
  for (let s of sides) f.box(s * (w / 2 - 0.156), 0.092, 0, 0.312, 0.29, 17.85, bone)
  for (let j = 0; j < 10; j++) {
    const y = 0.117 + j * 0.427
    f.box(0, 0.098, y, w, 0.218, 0.396, j === 0 ? grey : limestone, LIMESTONE)
  }
  for (let [x, width] of [
    [oriel, 3.14],
    [door, 1.99],
    [w * 0.408, 0.853],
  ]) {
    for (let s of sides) f.box(x + s * (width / 2 + 0.126), 0.261, 0.223, 0.221, 0.283, 3.47, 0xafa28f)
    f.box(x, 0.248, 3.69, width + 0.622, 0.465, 0.214, bone)
    f.face(x, 0.244, 0.212, width, 3.47, iron)
  }
  for (let s of sides) {
    const x = door + 0.476 * s
    f.face(x, 0.278, 0.231, 0.92, 3.37, 0x225059)
    for (let [y, h] of [
      [0.43, 0.775],
      [1.38, 1.82],
      [3.26, 0.223],
    ]) {
      f.face(x, 0.301, y, 0.724, h, 0x173b43)
      f.face(x, 0.322, y + 0.053, 0.621, h - 0.111, 0x295962)
    }
    f.box(door + 0.107 * s, 0.374, 1.36, 0.06, 0.128, 0.471, 0xbf9b66)
  }
  f.face(oriel, 0.275, 0.684, 3.04, 2.32, 0x524e46)
  for (let i = 0; i < 9; i++) f.face(oriel, 0.302, 0.83 + i * 0.23, 3.02, 0.028, grey)
  sash(f, w * 0.408, 0.326, 0.794, 0.791, 2.86, dark, iron, 5, 4)
  for (let j = 0; j < 4; j++) {
    const y = 4.38 + 3.276 * j
    const h = j === 3 ? 2.22 : 2.47
    for (let x of [oriel, door]) {
      const left = x === oriel,
        z = left && j < 2 ? 1.097 : 0.199
      if (z > 1) {
        f.box(x, 0.57, y - 0.263, 3.53, 1.066, 3.42, limestone, LIMESTONE)
        for (let s of sides) f.box(x + s * 1.72, 0.63, y - 0.394, 0.156, 1.19, 3.48, bone)
      }
      const width = left ? 2.894 : 2.34
      f.face(x, z + 0.027, y, width + 0.24, h + 0.179, grey)
      for (let i = -1; i <= 1; i++) {
        const u = x + (i * width) / 3
        sash(f, u, z + 0.051, y + 0.031, width / 3 - 0.094, h, panes[(i + j + 4) % 6], bone, 2, 2)
        if (left && j === 0)
          archHead(f, u, z + 0.091, y + h - 0.281, width / 6 - 0.053, 0.327, 0.101, bone, blue, 0.152, 8)
      }
      for (let i = -1.5; i <= 1.5; i++)
        f.box(x + (i * width) / 3, z + 0.124, y - 0.061, 0.108, 0.19, h + 0.262, bone)
      f.box(x, z + 0.161, y - 0.126, width + 0.397, 0.28, 0.148, bone)
      if (!left && j > 0 && j < 3) railing(f, x, 1.019, y + 0.093, 2.98)
      if (!left && !j)
        for (let i = -5; i <= 5; i++) f.round(x + i * 0.244, 0.514, y, 0.067, 0.49, limestone, 0.105, 7)
    }
  }
  for (let x of [oriel, door]) {
    dormer(f, x, 18.096, 1.98, true)
    for (let s of sides) beam(f, [x + s * 1.11, 19.923, 0.031], [x, 20.631, 0.031], 0.179, bone, 0.271)
  }
  for (let s of sides) {
    const x = oriel + s * 1.37
    beam(f, [x, 3.14, 0.23], [x, 4.019, 1.072], 0.292, grey, 0.44)
    f.box(x, 0.966, 3.907, 0.46, 0.697, 0.281, bone)
    beam(f, [oriel + s * 2.013, 10.62, 1.19], [oriel, 11.603, 1.19], 0.21, bone, 0.391)
  }
  f.b.tri(f.p(oriel - 2, 10.632, 1.11), f.p(oriel + 2, 10.632, 1.11), f.p(oriel, 11.612, 1.11), limestone)
  f.round(oriel, 1.162, 10.47, 0.309, 0.743, bone, 0.227, 10)
  for (let [height, span] of [
    [4.01, 0.513],
    [7.32, 0.325],
    [10.58, 0.377],
    [16.91, 0.364],
    [17.42, 0.518],
    [17.89, 0.891],
  ])
    f.box(0, 0.145, height, w + 0.061, span, 0.176, bone)
  for (let i = -12; i <= 12; i++) f.box(i * 0.343, 0.322, 17.63, 0.154, 0.431, 0.319, bone)
}
