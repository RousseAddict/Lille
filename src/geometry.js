// All model coordinates are metres east, up, south from central Lille.
export const WALL = 1,
  SPECIAL = 2,
  TILE = 3,
  SLATE = 4,
  ZINC = 5,
  PAVING = 6,
  TREE = 7,
  GROUND = 8,
  CLOCK = 9,
  BRICK = 10,
  GLASS = 11,
  WATER = 12,
  WALLPLAIN = 13,
  GOTHIC = 14,
  PLACE = 23,
  RANG = 24,
  QUARTIER = 25,
  SETTS = 26,
  FLAGS = 27,
  ROAD = 28,
  CLAY = 29,
  SOIL = 30,
  CIVIC = 31,
  RETAIL = 32,
  ARCS = 33,
  FLANDRE = 34,
  BOULEVARD = 35,
  HOTEL_GLASS = 36,
  ESQUERMES = 37,
  PANE = 38,
  TERRACE = 39,
  WORKSHOP = 42,
  TINTED_GLASS = 44,
  BRONZE = 45,
  GRANITE = 46,
  MEADOW = 54,
  SIDINGS = 55,
  MIRROR = 58,
  POLISHED_STEEL = 59

export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function tint(col, f) {
  const ch = (c) => Math.min(255, Math.floor((c & 255) * f))
  return (ch(col >> 16) << 16) + (ch(col >> 8) << 8) + ch(col)
}

export class Batch {
  positions = []
  coords = []
  colors = []
  indices = []
  point(p, uv, color, kind) {
    this.positions.push(p[0], p[1], p[2])
    this.coords.push(uv[0], uv[1])
    this.colors.push(color >> 16, color >> 8, color, kind)
  }
  tri(a, b, c, color, kind = 0, u = [0, 0], v = [1, 0], w = [0.5, 1]) {
    const i = this.positions.length / 3
    this.point(a, u, color, kind)
    this.point(b, v, color, kind)
    this.point(c, w, color, kind)
    this.indices.push(i, i + 1, i + 2)
  }
  quad(a, b, c, d, color, kind = 0, x = 0, y = 0, width = 1, height = 1) {
    const i = this.positions.length / 3
    this.point(a, [x, y], color, kind)
    this.point(b, [x + width, y], color, kind)
    this.point(c, [x + width, y + height], color, kind)
    this.point(d, [x, y + height], color, kind)
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  tree(x, z, h, r) {
    const turn = r() * Math.PI,
      n = Math.floor(r() * 4),
      col = tint(0xe3f3df, 0.76 + r() * 0.34)
    const y = h * 0.58,
      w = h * (0.39 + r() * 0.13)
    for (let i = 0; i < 2; i++) {
      const a = turn + i * Math.PI * 0.5,
        dx = Math.cos(a) * w,
        dz = Math.sin(a) * w
      this.quad(
        [x - dx, -0.22, z - dz],
        [x + dx, -0.22, z + dz],
        [x + dx, h, z + dz],
        [x - dx, h, z - dz],
        col,
        TREE,
        (n % 2) / 2,
        Math.floor(n / 2) / 2,
        0.5,
        0.5,
      )
    }
    this.quad(
      [x - w, y, z - w],
      [x + w, y, z - w],
      [x + w, y, z + w],
      [x - w, y, z + w],
      col,
      TREE,
      (n % 2) / 2,
      Math.floor(n / 2) / 2 + 0.1,
      0.5,
      0.4,
    )
  }
  finish() {
    return {
      positions: new Float32Array(this.positions),
      coords: new Float32Array(this.coords),
      colors: new Uint8Array(this.colors),
      indices:
        this.positions.length / 3 < 65536 ? new Uint16Array(this.indices) : new Uint32Array(this.indices),
    }
  }
}

// A local coordinate frame for swept solids, mouldings and planar façades.
export class Frame {
  constructor(batch, x = 0, z = 0, a = 0) {
    this.b = batch
    this.x = x
    this.z = z
    this.a = a
    this.c = Math.cos(a)
    this.s = Math.sin(a)
  }
  p(x, y, z) {
    return [this.x + x * this.c - z * this.s, y, this.z + x * this.s + z * this.c]
  }
  shift(x, z, a = 0) {
    const [u, , v] = this.p(x, 0, z)
    return new Frame(this.b, u, v, this.a + a)
  }
  face(x, z, y, w, h, col, kind = 0, u = 0, v = 0, du = 1, dv = 1) {
    this.b.quad(
      this.p(x - w / 2, y, z),
      this.p(x + w / 2, y, z),
      this.p(x + w / 2, y + h, z),
      this.p(x - w / 2, y + h, z),
      col,
      kind,
      u,
      v,
      du,
      dv,
    )
  }
  slab(x, z, y, w, d, col, kind = 0) {
    this.b.quad(
      this.p(x - w / 2, y, z + d / 2),
      this.p(x + w / 2, y, z + d / 2),
      this.p(x + w / 2, y, z - d / 2),
      this.p(x - w / 2, y, z - d / 2),
      col,
      kind,
      0,
      0,
      w / 5,
      d / 5,
    )
  }
  box(x, z, y, w, d, h, col, kind = 0, wt = w, dt = d, top = col) {
    const p = (i, j, k) => this.p(x + (i * (k ? wt : w)) / 2, y + h * k, z + (j * (k ? dt : d)) / 2)
    const s = [p(-1, 1, 0), p(1, 1, 0), p(1, -1, 0), p(-1, -1, 0)]
    const t = [p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1)]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        width = i % 2 ? d : w
      this.b.quad(
        s[i],
        s[j],
        t[j],
        t[i],
        col,
        kind,
        0,
        0,
        kind === CURTAIN ? Math.max(1, Math.round(width / 1.75)) : width / 5,
        kind === CURTAIN
          ? Math.max(1, Math.round(h / 3.45))
          : Math.hypot(h, (i % 2 ? w - wt : d - dt) * 0.5) / 5,
      )
    }
    if (wt * dt > 0.001) this.b.quad(...t, top, kind, 0, 0, wt / 5, dt / 5)
    if (wt > w || dt > d) this.b.quad(...s, tint(col, 0.6))
  }
  round(x, z, y, r, h, col, rt = r, n = 16, kind = 0) {
    const at = (a, r, y) => this.p(x + Math.cos(a) * r, y, z + Math.sin(a) * r)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        b = ((i + 1) / n) * Math.PI * 2,
        c = at(b, rt, y + h),
        d = at(a, rt, y + h)
      this.b.quad(at(a, r, y), at(b, r, y), c, d, col, kind, 0, 0, (r / n) * 1.26, h / 5)
      if (rt > 0) this.b.tri(d, c, this.p(x, y + h, z), col, kind)
    }
  }
}

export const CURTAIN = 15,
  PANEL = 16,
  LIMESTONE = 17,
  LETTERS = 18,
  ROOFLIGHT = 19,
  PERFORATED = 20,
  BALLAST = 21,
  ALUMINIUM = 22

// Structural members with a rectangular section along an arbitrary axis.
export function beam(f, a, b, width, col, depth = width) {
  const [x, y, z] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    dz = b[2] - z
  const length = Math.hypot(dx, dy, dz),
    span = Math.hypot(dx, dz)
  if (span < 0.0001) {
    f.box(x, z, Math.min(y, b[1]), width, depth, length, col)
    return
  }
  const ux = dx / span,
    uz = dz / span
  const ring = ([x, y, z]) =>
    [-1, 1, 1, -1].map((sign, i) => {
      const s = sign * depth * 0.5,
        t = ((i < 2 ? -0.5 : 0.5) * width) / length
      return f.p(x - uz * s - ux * dy * t, y + span * t, z + ux * s - uz * dy * t)
    })
  const p = ring(a),
    q = ring(b)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    f.b.quad(p[i], p[j], q[j], q[i], col)
  }
  f.b.quad(...p, col)
  f.b.quad(...q, col)
}
