import {
  Batch,
  Frame,
  rng,
  tint,
  BRICK,
  LIMESTONE,
  WALL,
  WALLPLAIN,
  CURTAIN,
  GLASS,
  TERRACE,
  WORKSHOP,
} from './geometry.js'
import { HOUSE, FLEMISH, ASHLAR, FLATS, OFFICE, DEPOT, STRIP, modules, facadeColor } from './frontage.js'
const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a))

function building(b, points, ends, faces, h, pitch, type, rnd, detail, relief, survey) {
  const n = ends[0]
  let best = Infinity,
    u = 0,
    v = 0,
    offset = 0,
    span = 0
  // Align the ridge to the long dimension of the minimum-area enclosing rectangle.
  for (let i = 0; i < n; i += Math.ceil(n / 30)) {
    const [x, z] = points[i],
      q = points[(i + 1) % n],
      length = Math.hypot(x - q[0], z - q[1])
    const c = (x - q[0]) / length,
      s = (z - q[1]) / length
    let l = Infinity,
      t = Infinity,
      r = -Infinity,
      d = -Infinity
    for (let j = 0; j < n; j++) {
      const p = points[j],
        a = p[0] * c + p[1] * s,
        m = p[1] * c - p[0] * s
      if (a < l) l = a
      if (a > r) r = a
      if (m < t) t = m
      if (m > d) d = m
    }
    if ((r - l) * (d - t) < best) {
      best = (r - l) * (d - t)
      if (r - l > d - t) {
        u = c
        v = s
        offset = (d + t) / 2
        span = (d - t) / 2
      } else {
        u = -s
        v = c
        offset = -(l + r) / 2
        span = (r - l) / 2
      }
    }
  }
  const rise = span > 19 || span < 0.8 || h > 36 || pitch < 0.7 ? 0 : clamp(pitch, 0.8, span * 0.98)
  const generic = (type & 4) !== 0,
    industrial = (type & 8) !== 0
  type &= 3
  const kind = type + 2
  let color = tint(type === 1 ? 0xffe8d2 : type === 2 ? 0xe9e8ea : 0xd5d3d3, 0.72 + rnd() * 0.42)
  if (!rise && h < 6) color = tint(color, 0.82)
  const roofpt = (x, z, across) => [x, h + rise * (1 - Math.abs(across) / span), z]
  const scale = Math.hypot(1, rise / span) / 5
  for (const p of points) {
    const [x, z] = p
    p[2] = z * u - x * v - offset
    p[3] = roofpt(x, z, p[2])
    p[4] = [(x * u + z * v) / 5, -p[2] * scale]
  }
  function crossing(p, q) {
    const f = p[2] / (p[2] - q[2])
    const x = p[0] + f * (q[0] - p[0]),
      z = p[1] + f * (q[1] - p[1])
    return [x, z, 0, [x, h + rise, z], [(x * u + z * v) / 5, 0]]
  }
  const face = (a, c, d) => b.tri(a[3], c[3], d[3], color, kind, a[4], c[4], d[4])
  for (let i = 0; i < faces.length; i += 3) {
    const a = points[faces[i]],
      c = points[faces[i + 1]],
      d = points[faces[i + 2]]
    if (!rise || (a[2] >= 0 && c[2] >= 0 && d[2] >= 0) || (a[2] <= 0 && c[2] <= 0 && d[2] <= 0)) {
      face(a, c, d)
    } else {
      const [p, q, r] = a[2] > 0 === c[2] > 0 ? [d, a, c] : a[2] > 0 === d[2] > 0 ? [c, d, a] : [a, c, d]
      const s = crossing(p, q),
        t = crossing(p, r)
      face(p, s, t)
      face(q, r, t)
      face(q, t, s)
    }
  }
  const style = Math.floor(rnd() * 8),
    base = tint(0xfff9f3, 0.71 + rnd() * 0.36)
  const modern = h > 32 || (best > 1300 && span > 13)
  const glazed =
    modern && h > 20 && style % 4 !== 0 && Math.hypot(points[0][0] - 775, points[0][1] + 70) < 398
  const [px, pz] = points[0]
  const saintSo = generic && px > 432 && px < 1390 && pz > 919 && (pz < 1550 || (px > 905 && pz < 1940))
  const fives = px > 1240 && px < 1840 && pz > -128 && pz < 435
  const central =
    (px > -455 && px < 155 && pz > 206 && pz < 815) ||
    (px > -1110 && px < -456 && pz > 482 && pz < 930) ||
    (px > 145 && px < 332 && pz > 1805 && pz < 2040) ||
    (px > 288 && px < 442 && pz > 132 && pz < 272) ||
    (px > 590 && px < 782 && pz > 190 && pz < 334) ||
    (px > -82 && px < 295 && pz > -534 && pz < -196)
  const local =
    survey ||
    saintSo ||
    (generic && (central || fives || (px >= -2820 && px <= -1170 && pz >= 2270 && pz < 4000)))
  const housingBlock = h > 13.2 || best > 445
  // Deep modern blocks keep their measured floor grid. Smaller plots
  // alternate brick and dressed stone with the longer bays near République.
  const historic = survey && h >= 4.1 && h < 23 && best < 1575 && !(industrial && h < 7 && best > 340)
  const finish = historic
    ? type === 1 || (pz < 0 ? style < 6 : style < 3)
      ? FLEMISH
      : ASHLAR
    : (industrial && (!saintSo || h < 11)) || (h < 4.1 && best > 98)
      ? DEPOT
      : !housingBlock
        ? HOUSE
        : fives ||
            central ||
            (saintSo && ((px > 1090 && pz < 1175) || pz > 1360)) ||
            (px > -1730 && pz > 2590 && pz < 3460 && h > 8.6) ||
            (h > 21 && span < 11)
          ? FLATS
          : style % 3 === 0
            ? STRIP
            : OFFICE
  let start = 0,
    chimney = false
  for (const end of ends) {
    // Survey polygons come in both windings. +Z of a frontage points
    // outwards on the perimeter and into the court on interior rings.
    let signed = 0
    if (local)
      for (let k = start; k < end; k++) {
        const [x, z] = points[k],
          [u, v] = points[k + 1 === end ? start : k + 1]
        signed += x * v - z * u
      }
    const reverse = signed > 0 === (start === 0)
    for (let i = start; i < end; i++) {
      const p = points[i],
        q = points[i + 1 === end ? start : i + 1]
      const [x, z] = p,
        [xx, zz] = q,
        dx = xx - x,
        dz = zz - z,
        len = Math.hypot(dx, dz)
      // Use full-height atlases only for the old background. Other streets have
      // one set of bays per storey with a separate entrance course.
      const housing = generic && !industrial && !modern && h >= 4.2 && len >= 2.45
      const shed = generic && industrial && len > 4.5
      const walls = shed
        ? WORKSHOP
        : housing
          ? TERRACE + (style % 3)
          : glazed
            ? CURTAIN
            : modern
              ? GLASS
              : h < 4 || len < 1.8
                ? WALLPLAIN
                : WALL
      const bays = Math.max(1, Math.round(len / (shed ? 5.8 : 2.86)))
      const floors = Math.max(1, Math.round(h / 3.37))
      const role = survey ? (survey[i >> 3] >>> ((i & 7) * 2)) & 3 : undefined
      if (survey && (role === 1 || len < 1.46 || h < 2.35)) {
        // Blind gables and party walls are masonry, without false openings.
        const material = finish === ASHLAR || finish === FLATS ? LIMESTONE : BRICK
        b.quad(
          [x, -0.12, z],
          [xx, -0.12, zz],
          [xx, h, zz],
          [x, h, z],
          material === BRICK ? 0x985940 : 0xc4b9a8,
          material,
          0,
          0,
          len / 5,
          h / 5,
        )
      } else if (local && (survey || len > 1.65) && h >= 2.35) {
        const [left, right] = reverse ? [q, p] : [p, q]
        const [count, levels] = modules(len, h, finish)
        const [a, c] = left,
          [d, e] = right
        const eaves = rise && Math.abs(q[2] - p[2]) < len * 0.31 && Math.abs(p[2]) > span * 0.73
        b.quad(
          [a, 0, c],
          [d, 0, e],
          [d, h, e],
          [a, h, c],
          facadeColor(finish, style),
          finish,
          0,
          0,
          count,
          levels,
        )
        // A separate mesh already occupies role zero. Preserve the
        // complete base wall but never add a second set of projections.
        if (!survey || role >= 2)
          relief.push(
            a,
            c,
            d,
            e,
            h,
            eaves ? rise : 0,
            count,
            levels,
            finish,
            survey ? style + (role === 3 ? 16 : 8) : style,
          )
      } else {
        if ((housing || shed || (generic && modern)) && start === 0 && len > 2.8) {
          const eaves = rise && Math.abs(q[2] - p[2]) < len * 0.31 && Math.abs(p[2]) > span * 0.73
          relief.push(x, z, xx, zz, h, eaves ? rise : 0, bays, floors, walls, style)
        }
        const w = Math.max(1, Math.round(len / 8.6))
        b.quad(
          [x, -0.12, z],
          [xx, -0.12, zz],
          [xx, h, zz],
          [x, h, z],
          base,
          walls,
          housing || shed ? style * 128 : style * 64,
          0,
          housing || shed ? bays : walls === WALL ? w : glazed ? len / 1.76 : len / 5,
          housing || shed ? floors : walls === WALL ? 1 : glazed ? h / 3.52 : h / 5,
        )
      }
      if (glazed && len > 5) {
        const wallFrame = new Frame(b, x, z, Math.atan2(dz, dx))
        const storeys = Math.round(h / 3.52)
        for (let n = 1; n <= storeys; n++)
          wallFrame.box(
            len * 0.5,
            0,
            (n * h) / storeys - 0.4,
            len,
            0.56,
            0.48,
            style % 2 ? 0x81919d : 0xd4ccbb,
          )
      }
      if (rise) {
        const a = [x, h, z],
          c = [xx, h, zz]
        const g = tint(base, 0.78)
        if (p[2] * q[2] < 0) {
          const t = crossing(p, q)
          b.tri(a, p[3], t[3], g, WALLPLAIN)
          b.tri(a, c, t[3], g, WALLPLAIN)
          b.tri(c, q[3], t[3], g, WALLPLAIN)
        } else b.quad(a, c, q[3], p[3], g, WALLPLAIN)
      }
      if (survey || !detail || len < 3 || h < 5 || modern) continue
      const frame = new Frame(b, x, z, Math.atan2(dz, dx))
      frame.box(len * 0.5, 0, h - 0.22, len, 0.42, 0.22, 0xb7ab9b)
      if (!rise || Math.abs(q[2] - p[2]) > len * 0.3 || Math.abs(p[2]) < span * 0.82) continue
      const sign = Math.sign(p[2])
      if (!chimney && rnd() < 0.7) {
        const y = h + rise * 0.9
        frame.box(len * 0.22, -sign * span * 0.42, h, 1.22, 0.67, y - h + 0.95, 0x955444)
        frame.box(len * 0.22, -sign * span * 0.42, y + 0.91, 1.38, 0.87, 0.22, 0xc6b5a2)
        chimney = true
      }
      if (h < 9 || rise < 1.9 || rnd() < 0.22) continue
      const count = Math.floor(len / 3.3),
        pos = -sign * 0.67 * Math.sign(dx * u + dz * v)
      for (let k = 0; k < count; k++) {
        const l = (len * (k + 0.5)) / count
        frame.box(l, pos, h, 1.27, 1.45, 1.56, 0xb5aca1)
        frame.box(l, pos, h + 1.56, 1.53, 1.7, 0.48, 0x545355, 0, 0.18, 1.7)
        frame.face(l, pos - Math.sign(pos) * 0.73, h + 0.21, 0.78, 1.19, 0x3c4347)
      }
    }
    start = end
  }
}

export async function generate(res, emit) {
  const data = new Int16Array(
    await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  )
  const relative = data[0] === -32768 && (data[1] === 2 || data[1] === 3 || data[1] === 4)
  let i = relative ? 2 : 0
  while (i < data.length) {
    const x = data[i++],
      z = data[i++],
      size = (data[i++] & 65535) + (data[i++] << 16)
    const ox = relative ? x : 0,
      oz = relative ? z : 0
    const end = i + size,
      b = new Batch(),
      r = rng((x + 4608) * 8192 + z + 2048),
      tall = []
    const relief = [],
      fixtures = []
    const detail = Math.hypot(x, z) < 470
    while (i < end) {
      const n = data[i++]
      if (n === -2) {
        fixtures.push(ox + data[i++] / 10, oz + data[i++] / 10, data[i++] / 1000, data[i++])
        continue
      }
      if (n === -1) {
        b.tree(ox + data[i++] / 10, oz + data[i++] / 10, data[i++] / 10, r)
        continue
      }
      const holes = data[i++],
        nt = data[i++],
        h = data[i++] / 10,
        pitch = data[i++] / 10,
        type = data[i++]
      const ends = [n]
      for (let k = 0; k < holes; k++) ends.unshift(ends[0] - data[i++])
      const pts = []
      for (let j = 0; j < n; j++) pts.push([ox + data[i++] / 10, oz + data[i++] / 10])
      if (h + pitch > 28) {
        const xs = pts.map((p) => p[0]),
          zs = pts.map((p) => p[1])
        const cx = (Math.min(...xs) + Math.max(...xs)) * 0.5,
          cz = (Math.min(...zs) + Math.max(...zs)) * 0.5
        tall.push([cx, cz, h + pitch, Math.max(...pts.map(([x, z]) => Math.hypot(x - cx, z - cz)))])
      }
      const faces = data.subarray(i, i + nt * 3)
      i += nt * 3
      const survey = type & 16 ? data.subarray(i, i + Math.ceil(n / 8)) : null
      if (survey) i += survey.length
      building(b, pts, ends, faces, h, pitch, type, r, detail, relief, survey)
    }
    const batch = b.finish()
    const fronts = new Float32Array(relief)
    emit({ batch, tall, fronts, fixtures }, [fronts.buffer, ...Object.values(batch).map((a) => a.buffer)])
  }
}
