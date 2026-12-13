import { palaisFront } from './palaisFront.js'
import { vaillant } from './arbonnoise.js'
import { facultyFront } from './moulins.js'
import { residenceFront } from './concorde.js'
import { maison } from './maisons.js'
import { southernFront } from './southernFronts.js'
import { parkElevation } from './parkQuarter.js'
import { sash, archHead } from './stonework.js'
import { arch } from './auditoriums.js'
import { oldBlocks } from './oldBlocks.js'
import { waterBlocks } from './waterBlocks.js'
import { southBlocks } from './southBlocks.js'
import { westBlocks } from './westBlocks.js'
import { plaque } from './streetsWest.js'
import { terrace } from './promenades.js'
import { dedicated } from './extension.js'
import { avenues } from './avenues.js'
import {
  Batch,
  ESQUERMES,
  BOULEVARD,
  PANEL,
  beam,
  FLANDRE,
  CIVIC,
  QUARTIER,
  RETAIL,
  SLATE,
  ZINC,
  TILE,
  BRICK,
  CURTAIN,
  LIMESTONE,
} from './geometry.js'
import { street, print, dormer, rails } from './downtown.js'
import { blocks } from './blocks.js'
import { fascia } from './signs.js'

const pale = 0xe2d6bf,
  metal = 0x383d41,
  ivory = 0xf2e8d4
const canvas = [0x79332c, 0x284a41, 0xbd8c54, 0x393538, 0x9b3027]
const colours = [0xfff9ef, 0xf8e3cd, 0xf2ebdc, 0xffefdd, 0xece0d6, 0xfffbf6]

// Slice by storey, preserving the number of bays and the position of the door on narrow plots.
function windows(f, id, h, style, old) {
  const w = f.w,
    bays = Math.max(1, Math.round(w / (old ? 2.29 : 2.86))),
    dx = w / bays
  const shop = Math.min(h * 0.49, old ? 3.75 : 4.27),
    floors = Math.max(1, Math.round((h - shop) / (old ? 3.16 : 3.61))),
    dy = (h - shop) / floors
  const tone = colours[id % colours.length]
  const stone = style === 0 || style === 4 || style === 6
  f.box(0, -0.106, 0, w, 0.654, h, pale, LIMESTONE)
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5 - bays / 2) * dx
    for (let k = 0; k < floors; k++) {
      const y = shop + k * dy,
        j = Math.min(2, floors - k - 1)
      let u = (i % 4) * 155.25
      if (style === 0) print(f, FLANDRE, [630 + u, 2, 785 + u, 285], y, dy, x, dx, 0.237, tone)
      else if (style <= 2) {
        u += style === 1 ? 3 : 630
        const rows = style === 1 ? [631, 805, 1010] : [631, 802, 992],
          a = Math.min(1, j)
        print(f, FLANDRE, [u, rows[a], u + 155, rows[a + 1]], y, dy, x, dx, 0.237, tone)
      } else if (style === 5) {
        u = 644 + (i % 5) * 108.5
        print(f, QUARTIER, [u, k ? 4 : 201, u + 108, k ? 201 : 390], y, dy, x, dx, 0.237, tone)
      } else if (style === 6) {
        u = 629 + (i % 5) * 124
        print(f, CIVIC, [u, j ? 872 : 633, u + 124, j ? 1152 : 872], y, dy, x, dx, 0.237, tone)
      } else {
        u += style === 3 ? 3 : 630
        const rows = [552, 795, 1042, 1251]
        print(f, RETAIL, [u, rows[j], u + 155, rows[j + 1]], y, dy, x, dx, 0.237, tone)
      }
      if (old || k === 0) f.box(x, 0.262, y + 0.058, dx * 0.747, 0.29, 0.104, stone ? ivory : pale)
    }
    if (stone || style === 1) f.box(x - dx * 0.5, 0.255, shop, 0.13, 0.234, h - shop, pale)
    if (old && style < 3) {
      const u = (style === 1 ? 3 : 630) + ((i + Math.max(0, 3 - bays)) % 4) * 155.25
      print(
        f,
        FLANDRE,
        [u, style === 0 ? 288 : style === 1 ? 1011 : 993, u + 155, style === 0 ? 624 : 1250],
        0,
        shop,
        x,
        dx,
        0.253,
        tone,
      )
      f.box(x - dx * 0.5, 0.245, 0, 0.16, 0.28, shop, pale)
    }
  }
  if (!old || style >= 3) {
    const n = Math.max(1, Math.round(w / 8))
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n / 2) * w) / n
      const [kind, rect] = [
        [FLANDRE, [630, 992, 1250, 1251]],
        [FLANDRE, [3, 1012, 622, 1251]],
        [QUARTIER, [632, 397, 1248, 618]],
        [FLANDRE, [630, 285, 1251, 621]],
        [RETAIL, [629, 298, 1250, 547]],
        [RETAIL, [5, 300, 624, 548]],
        [RETAIL, [4, 14, 623, 285]],
      ][(id + j) % 7]
      print(f, kind, rect, 0, shop, x, w / n, 0.253, tone)
      f.box(x - w / (2 * n), 0.25, 0, 0.275, 0.39, shop, stone ? pale : metal)
    }
  }
  f.box(0, 0.27, shop - 0.12, w, 0.46, 0.17, stone ? ivory : pale)
  if (floors > 2) {
    const y = h - dy
    f.box(0, 0.25, y - 0.11, w, 0.49, 0.17, pale)
    if (stone && w > 4) {
      f.box(0, 0.52, y - 0.14, w, 0.99, 0.17, ivory)
      for (const v of [y + 0.18, y + 0.83]) f.box(0, 0.984, v, w, 0.047, 0.049, metal)
      for (let x = -w * 0.5 + 0.1; x < w * 0.5; x += 0.215) f.face(x, 0.982, y, 0.034, 0.85, metal)
    }
  }
  if (
    ![34405006, 34403822, 34403823, 34403824, 34403821, 34403820].includes(id) &&
    (id % 4 === 0 || (style === 2 && old)) &&
    w > 4.1 &&
    w < 27
  ) {
    const col = canvas[id % 5],
      y = shop - 0.52,
      z = old ? 1.34 : 1.92
    f.b.quad(
      f.p(-w * 0.47, y, 0.32),
      f.p(w * 0.47, y, 0.32),
      f.p(w * 0.47, y - 0.51, z),
      f.p(-w * 0.47, y - 0.51, z),
      col,
    )
    f.face(0, z, y - 0.72, w * 0.94, 0.22, col)
    f.face(0, z + 0.01, y - 0.713, w * 0.94, 0.023, ivory)
  }
}
function attic(f, id, h, r, d, old) {
  const w = f.w
  f.box(0, 0.17, h - 0.32, w + 0.08, 0.69, 0.17, pale)
  f.box(0, 0.16, h - 0.15, w + 0.16, 0.94, 0.21, ivory)
  if (w < 3.25 || d < 2) return
  const tiled = old && id % 4 !== 1,
    material = tiled ? TILE : id % 7 === 2 ? ZINC : SLATE
  const rise = Math.min(Math.min(d * 0.9, 6.1), Math.max(old ? 3.24 : 2.87, r - h)),
    span = Math.min(d, old ? 8.7 : 10.2)
  const col = tiled ? [0xd1a28b, 0xffefda, 0xdfba94, 0xffc598][id % 4] : 0xa2a4ae
  if (tiled) f.box(0, -span / 2 + 0.26, h, w + 0.14, span + 0.36, rise, col, material, w + 0.09, 0.12)
  else {
    f.box(0, -span / 2 + 0.26, h, w + 0.1, span + 0.36, rise * 0.76, col, material, w - 0.27, span - 1.87)
    f.box(
      0,
      -span / 2 + 0.26,
      h + rise * 0.76,
      w - 0.27,
      span - 1.86,
      rise * 0.24,
      col,
      material,
      w - 0.45,
      0.15,
    )
  }
  f.box(0, -span / 2 + 0.26, h + rise - 0.045, w, 0.29, 0.18, tiled ? 0x975637 : 0x6e7177)
  let n = Math.max(1, Math.round(w / (old ? 4.58 : 4.2)))
  for (let j = 0; j < n; j++)
    dormer(
      f.shift(0, tiled ? -0.24 : 0.19),
      ((j + 0.5 - n / 2) * w) / n,
      h + 0.085,
      Math.min((w / n) * 0.51, 1.54),
      !tiled,
    )
  if (w > 4.45) {
    const x = (id % 2 ? 0.5 : -0.5) * (w - 1.21)
    f.box(x, -span * 0.48, h + rise - 1.73, 0.77, 1.32, 2.78, pale, BRICK)
    f.box(x, -span * 0.48, h + rise + 1.05, 0.91, 1.43, 0.17, pale)
    for (const s of [-1, 1]) f.box(x, -span * 0.48 + s * 0.34, h + rise + 1.22, 0.24, 0.24, 0.47, 0x9d5638)
  }
}
function roundedBlock(f, h) {
  const w = f.w,
    n = Math.max(1, Math.round(w / 1.62))
  f.box(0, -0.17, 0, w + 0.03, 1.58, h, ivory, LIMESTONE)
  f.face(0, 0.65, 0, w, 4, 0xafc0c6, CURTAIN, 0, 0, n, 1)
  for (let j = 0; j < 5; j++) {
    const y = 4 + j * 3.1
    f.face(0, 0.65, y + 0.62, w, 2.06, 0xafbdc1, CURTAIN, 0, 0, n, 1)
    f.box(0, 0.64, y - 0.08, w + 0.17, 0.57, 0.34, pale)
  }
  for (let i = 0; i < n; i++) f.box((i / n - 0.5) * w, 0.71, 0, 0.136, 0.272, h, ivory)
  f.box(0, 0.46, h - 0.2, w + 0.12, 1.11, 0.43, ivory)
}
function hospice(f) {
  const w = f.w
  f.box(0, 0.35, 0, w, 1.04, 6.53, 0x393736)
  f.face(0, 0.91, 0, w * 0.67, 4.66, 0x181a1c)
  for (const s of [-1, 1])
    for (let j = 0; j < 11; j++) f.box(w * 0.414 * s, 0.91, j * 0.422, 0.84, 0.64, 0.374, 0x4a4641)
  for (let j = 0; j < 20; j++) {
    const p = (i, r) => f.p(r * Math.cos((i * Math.PI) / 20), 4.49 + r * Math.sin((i * Math.PI) / 20), 1.26)
    f.b.tri(p(j, 1.51), p(j + 1, 1.51), p(0, 0), 0x1b1c1e)
    f.b.quad(p(j, 1.51), p(j + 1, 1.51), p(j + 1, 2.13), p(j, 2.13), j % 2 ? 0x5a5049 : 0x48433f)
  }

  // Recessed oak leaves, panels and the radiating ironwork above the impost.
  for (let s of [-1, 1]) {
    const x = s * 0.691
    f.box(x, 0.948, 0.05, 1.35, 0.069, 4.41, 0x3b2c23)
    for (let j = 0; j < 3; j++)
      for (let k of [-1, 1]) {
        const u = x + k * 0.303,
          y = 0.34 + j * 1.29
        f.box(u, 1.004, y, 0.542, 0.079, 1.13, 0x67472e)
        f.box(u, 1.064, y + 0.07, 0.431, 0.06, 0.978, 0x423229)
        f.box(u, 1.104, y + 0.16, 0.339, 0.047, 0.788, 0x543c2d)
      }
    f.box(0.161 * s, 1.157, 1.41, 0.077, 0.073, 0.478, 0xb08d56)
    for (let y of [0, 0.39, 3.95, 4.23]) f.box(s * w * 0.416, 1.05, y, 1.07, 0.59, 0.206, 0x605850)
    f.box(1.635 * s, 1.23, 0.65, 0.24, 0.073, 0.76, 0xa28756)
  }
  for (let j = 0; j <= 12; j++)
    beam(
      f,
      [0, 4.49, 1.279],
      [1.49 * Math.cos((Math.PI * j) / 12), 4.49 + 1.49 * Math.sin((Math.PI * j) / 12), 1.279],
      0.044,
      0x8b7861,
    )
  f.box(0, 1.11, 4.039, 3.01, 0.51, 0.46, 0x312825)
  f.box(0, 1.04, 5.82, 0.46, 0.59, 0.92, 0x897763, 0, 0.63, 0.62)
  f.box(0, 1.09, 6.61, 4.59, 0.59, 0.19, 0x514c45)
  fascia(f, 'hospice', 0, 1.39, 4.091, 2.62, 0.362)
}
export function* elevations() {
  for (const source of [blocks, avenues, westBlocks, southBlocks, waterBlocks, oldBlocks])
    for (const [key, rows] of Object.entries(source)) {
      const b = new Batch(),
        old = [
          'angleterre',
          'oignons',
          'treille',
          'weppes',
          'gand',
          'monnaie',
          'chaussee',
          'cirque',
        ].includes(key)
      const details = []
      for (const [id, x, z, u, v, h, top, depth, shops] of rows) {
        if (id === 34368297 || dedicated.includes(id)) continue
        const f = street(b, [x, z], [u, v])
        if (facultyFront(f, id, h) || vaillant(f, id, h, details)) continue
        if (
          key.startsWith('metz') ||
          key.startsWith('stations') ||
          [34378837, 17604663, 34367170, 34367174].includes(id)
        ) {
          if (h >= 16 || f.w > 24 || id === 34378837) residenceFront(f, id, h, details)
          else if (!maison(f, id, h, top, depth, details, false))
            southernFront(f, id, h, top, depth, shops, false, details)
          continue
        }
        if (key.startsWith('ramadier')) {
          residenceFront(f, id, h, details)
          continue
        }
        if (key.startsWith('palais')) {
          if (h >= 16 || f.w > 19 || f.z < 0) palaisFront(f, id, h, details)
          else if (h > 8) centreFront(f, id, h, top, depth, details)
          else southernFront(f, id, h, top, depth, shops, false, details)
          continue
        }
        const massena =
          source === oldBlocks &&
          f.z > 360 &&
          f.z < 843 &&
          Math.abs(f.x + 590 + 0.089 * (Math.min(f.z, 765) - 363) - Math.max(0, f.z - 793) * 0.52) < 11
        if (key.startsWith('bassee') || massena || (/^(bonte|moselle)$/.test(key) && f.z > 1100)) {
          if (!maison(f, id, h, top, depth, details, massena)) frontage(f, id, h, top, depth, 'bassee')
          continue
        }
        if (key.startsWith('centre')) {
          centreFront(f, id, h, top, depth, details)
          continue
        }
        if (source === oldBlocks) {
          if (/^(waz|moulins|southAxis)/.test(key)) {
            southernFront(f, id, h, top, depth, shops, key.startsWith('southAxis'), details)
          } else if (key.startsWith('park')) {
            if (h >= 8 && (Math.abs(f.x - 393) < 70 || [34378826, 34378814, 34378829, 3092795].includes(id)))
              parkElevation(f, id, h, top)
            else historicFront(f, id, h, top, depth, id % 7 === 0)
          } else if (shops >= 2) {
            if (f.x > 370 || h < 8) frontage(f, id, h, top, depth, 'carnot')
            else theatreFront(f, id, h, top, depth)
          } else historicFront(f, id, h, top, depth, shops)
          continue
        }
        if (source === waterBlocks) {
          if (key === 'barre' || key === 'guerin') {
            windows(f, id, h, id % 5, true)
          } else residence(f, id, h, key)
          attic(f, id, h, top, depth, id % 3 !== 0 && key !== 'cour')
          continue
        }
        if (source === westBlocks || source === southBlocks) {
          frontage(f, id, h, top, depth, key)
          continue
        }
        if (source === avenues && newer.has(id)) {
          apartment(f, id, h, true)
          continue
        }
        if (source === avenues) {
          boulevardFront(f, id, h, top, depth, key)
          continue
        }
        if (id === 34399190) {
          roundedBlock(f, h)
          continue
        }
        const comtesse = (id >= 34403819 && id <= 34403824) || id === 34405006
        const style = comtesse
          ? 1
          : key === 'oignons' && h <= 12
            ? [34403105, 34402784, 34403122].includes(id)
              ? 1
              : 0
            : old
              ? id % 6
              : key === 'beauxArts' && id % 3
                ? 6
                : 2 + (id % 5)
        const facesCathedral = (f.x + 53) * f.s - (f.z + 347) * f.c > 25
        if (
          key === 'treille' &&
          facesCathedral &&
          ((id >= 34403170 && id <= 34403185) || id === 34403116 || id === 34403117)
        )
          gardenHouses(f, id, h)
        else windows(f, id, h, style, old)
        attic(f, id, h, top, depth, old)
        if (id === 34405006 && f.w < 5) hospice(f)
        if (!comtesse && ['oignons', 'monnaie', 'gand'].includes(key) && f.w > 4 && id % 6 === 2) {
          const a = f.w * 0.5 - 0.96
          f.box(a, 0.48, 3.67, 1.41, 0.07, 0.44, 0x18344e)
          fascia(f, key, a, 0.525, 3.717, 1.34, 0.33)
        }
      }
      const distantCount = b.indices.length
      for (const draw of details) draw()
      const batch = b.finish()
      if (details.length) batch.distantCount = distantCount
      yield batch
    }
}

// Rear façades of the narrow plots on Rue de la Monnaie, looking into the gardens.
function gardenHouses(f, id, h) {
  const plaster = [0xc15f4b, 0xdd9e39, 0xf3dfc4, 0xb95646, 0xe49579, 0xe5dbaf, 0x81a19c][id % 7]
  const frame = id % 2 ? 0x364444 : 0x505656
  const n = Math.max(1, Math.round(f.w / 2.05)),
    floors = Math.max(2, Math.round(h / 3.29))
  const w = f.w / n,
    dy = h / floors
  f.box(0, -0.2, 0, f.w, 0.94, h, plaster, LIMESTONE)
  for (let j = 0; j < floors; j++) {
    const y = j * dy
    f.box(0, 0.298, y + 0.04, f.w, 0.241, 0.11, plaster)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n * 0.5) * w,
        d = j === 0 && i === 0
      const start = y + (d ? 0.13 : 0.61),
        height = y + dy - 0.398 - start
      f.box(x, 0.29, start, w * 0.681, 0.19, height, frame)
      f.face(x, 0.401, start + 0.08, w * 0.583, height - 0.164, 0x96acb5, CURTAIN, 0, 0, 2, 1)
      f.box(x, 0.413, start + 0.675 * height, w * 0.65, 0.106, 0.089, frame)
      f.box(x, 0.42, start, 0.068, 0.117, height, frame)
      f.box(x, 0.346, start - 0.107, w * 0.754, 0.459, 0.117, pale)
    }
  }
  for (let s of [-1, 1]) f.box(s * (f.w / 2 - 0.064), 0.343, 0, 0.092, 0.163, h, metal)
  f.box(0, 1.96, 0.035, f.w, 2.89, 0.23, 0x646c36)
  for (let i = 0; i < 6; i++)
    f.box(
      f.w * (i / 6 - 0.42),
      3.11,
      0.255,
      f.w * 0.191,
      0.79,
      0.63 + 0.286 * Math.sin(i),
      0x586526,
      0,
      f.w * 0.113,
      0.52,
    )
}

// Recess the shop windows behind stone piers. Break long plots into several
// tenancies while continuing the upper cornices around the corner.
function boulevardFront(f, id, h, top, depth, area) {
  const w = f.w,
    centre = area === 'gare' || area === 'faidherbe'
  const paleStone = centre ? id % 4 !== 1 : id % 3 === 0
  const shop = Math.min(4.49, h * 0.45),
    n = Math.max(1, Math.round(w / (centre ? 3.06 : 2.84))),
    dx = w / n
  const floors = Math.max(1, Math.round((h - shop) / 3.95)),
    dy = (h - shop) / floors
  const tint = colours[id % colours.length]
  f.box(0, -0.16, 0, w, 0.94, h, pale, LIMESTONE)
  const frame = paleStone ? 0xf1e5d2 : 0xe4c7a7
  const light = paleStone ? [13, 171, 322, 473, 623] : [660, 807, 948, 1088, 1227]
  const bounds = [3, 235, 460, 627]
  const crowned = w > 7.1 && h > 12 && (id % 5 === 1 || id % 7 === 3)
  for (let k = 0; k < floors; k++) {
    const y = shop + k * dy,
      j = k === floors - 1 ? 2 : k % 2
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * dx,
        u = i % 4
      if (id % 7 === 0)
        print(
          f,
          RETAIL,
          [3 + 155 * u, 550 + 244 * Math.min(2, j), 158 + 155 * u, Math.min(1250, 794 + j * 244)],
          y,
          dy,
          x,
          dx,
          0.341,
          tint,
        )
      else print(f, BOULEVARD, [light[u], bounds[j], light[u + 1], bounds[j + 1]], y, dy, x, dx, 0.341, tint)
      f.box(x, 0.32, y + 0.043, dx * 0.793, 0.57, 0.159, frame)
      if (centre && k === 0 && w > 5.5) {
        f.box(x, 0.397, y + dy - 0.64, dx * 0.62, 0.48, 0.15, frame)
        f.box(x, 0.55, y + dy - 0.54, 0.28, 0.28, 0.32, pale, 0, 0.45, 0.39)
      }
    }
    f.box(0, 0.319, y - 0.097, w, 0.453, 0.162, pale)
    if (w > 4.6 && (k === floors - 1 || (k === 0 && centre))) {
      const z = k === 0 ? 1.117 : 0.888
      f.box(0, z * 0.61, y - 0.22, w, 0.97, 0.249, frame)
      for (let u of [0.19, 0.81, 0.92]) f.box(0, z, y + u, w, 0.051, 0.051, metal)
      for (let x = -w / 2 + 0.11; x < w / 2; x += 0.178) f.face(x, z, y, 0.036, 0.934, metal)
      for (let i = 0; i <= n; i++) f.box((i - n / 2) * dx, z, y, 0.079, 0.077, 1.037, metal)
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * dx
    f.box(x, 0.365, shop, 0.166, 0.228, h - shop, frame)
    f.box(x, 0.412, h - 0.84, 0.249, 0.36, 0.65, pale, 0, 0.46, 0.54)
  }
  const count = Math.max(1, Math.round(w / 8.29)),
    d = w / count
  for (let i = 0; i < count; i++) {
    const x = d * (i + 0.5 - count / 2),
      style = (id + i) % 5
    const restaurant = centre || style < 2
    if (restaurant) {
      if (style < 3)
        print(
          f,
          BOULEVARD,
          style === 0 ? [3, 638, 623, 944] : [3, 952, 623, 1250],
          0.096,
          shop - 0.1,
          x,
          d,
          0.337,
        )
      else
        print(
          f,
          RETAIL,
          style === 3 ? [631, 301, 1250, 545] : [5, 5, 622, 285],
          0.096,
          shop - 0.1,
          x,
          d,
          0.337,
        )
      if (d > 4 && style !== 4) {
        const col = [0x8f2527, 0x16352f, 0x333435, 0x7a2d26][style],
          z = centre ? 2.26 : 1.66
        f.b.quad(
          f.p(x - d * 0.48, shop - 0.74, 0.33),
          f.p(x + d * 0.48, shop - 0.74, 0.33),
          f.p(x + d * 0.48, shop - 1.23, z),
          f.p(x - d * 0.48, shop - 1.23, z),
          col,
        )
        f.box(x, z, shop - 1.48, d * 0.96, 0.081, 0.27, col)
        f.face(x, z + 0.049, shop - 1.42, d * 0.957, 0.026, ivory)
        for (let s of [-1, 1])
          beam(f, [x + d * 0.43 * s, shop - 1.8, 0.38], [x + d * 0.43 * s, shop - 1.31, z], 0.053, metal)
      }
    } else print(f, BOULEVARD, [632, 646, 1250, 801], 0, shop, x, d, 0.34, tint)
    f.box(x - d * 0.5, 0.39, 0, 0.32, 0.54, shop, frame)
  }
  f.box(0, 0.456, shop - 0.32, w, 0.83, 0.233, frame)
  if (centre && w > 6 && [34403535, 34399556, 34399696, 34399703, 34399715].includes(id)) {
    f.box(w / 2 - 1.18, 0.58, 4.78, 1.62, 0.095, 0.47, 0x143550)
    fascia(f, 'faidherbe', w / 2 - 1.18, 0.637, 4.84, 1.48, 0.36)
  }
  if ([34399556, 34399696, 34399715, 34399703].includes(id) && w > 8)
    terrace(f.shift(0, 1.75), Math.floor(w / 2.47), id % 2 ? 0x7e2121 : 0x2c4741)
  if (id === 34399789 && w > 14) chagnot(f, shop, h)
  if (id === 34399514 && f.x > 410) {
    f.box(0, 0.62, shop - 0.72, w, 0.44, 0.612, 0x2d3436)
    fascia(f, 'qg', 0, 0.855, shop - 0.688, w * 0.74, 0.557)
  }
  if (id === 34399787) {
    oriel(f, -w * 0.299, 1.86, shop + 0.39, w * 0.347, h - shop - 1.18, 5, ivory, 0x86352d)
    f.box(0.412 * w, 0.691, 5.47, 1.19, 0.45, 5.68, 0xa32a26)
    fascia(f, 'hotel', 0.412 * w, 0.945, 5.64, 0.94, 5.36, true)
  }
  if ([34399788, 34399696, 34399549, 34399705, 34399522].includes(id) && w > 5) {
    oriel(
      f,
      0,
      1.77,
      shop + 0.4,
      Math.min(w * 0.69, 4.15),
      h - shop - 0.95,
      floors,
      ivory,
      id === 34399788 ? 0xbe7951 : pale,
    )
    if (id === 34399788) f.box(0, 0.527, h, 4.33, 2.72, 4.69, 0x93939a, SLATE, 0.23, 0.81)
  }
  if (area === 'faidherbe' && Math.abs(f.z - 4 - (f.x - 116) * 0.18) < 13) {
    for (let x = -w * 0.5 + 0.21; x < w * 0.5; x += 0.584) {
      f.box(x, 0.634, h - 0.616, 0.224, 0.339, 0.34, frame, 0, 0.298, 0.578)
      if (id % 3 === 1) f.box(x, 0.773, shop - 0.563, 0.168, 0.31, 0.37, pale, 0, 0.326, 0.643)
    }
    for (let s of [-1, 1]) {
      f.box(s * (w * 0.5 - 0.25), 0.39, shop, 0.527, 0.68, h - shop, frame, LIMESTONE)
      for (let k = 0; k < floors; k++)
        f.box(s * (w * 0.5 - 0.25), 0.549, shop + k * dy, 0.618, 0.739, 0.306, ivory)
    }
  }
  attic(f, id, h, top, depth, false)
  if (crowned) {
    const y = h + 0.26
    f.box(0, 0.285, y, 3.16, 0.66, 1.76, frame)
    f.box(0, 0.29, y + 1.76, 3.69, 0.83, 1.56, pale, 0, 0.31, 0.7)
    f.face(0, 0.633, y, 1.56, 1.64, metal, CURTAIN, 0, 0, 2, 1)
    f.round(0, 0.34, y + 3.17, 0.25, 0.67, frame, 0.05, 9)
  }
}

// Angled oriels with pale stone corner posts and a separate window in each return.
function oriel(f, x, z, y, w, h, floors, col, accent) {
  const q = f.shift(x, z),
    dy = h / floors
  q.box(0, -0.45, y - 0.31, w + 0.121, 1.61, 0.36, col, 0, w + 0.3, 1.89)
  for (let k = 0; k < floors; k++) {
    const base = y + k * dy
    for (const s of [-1, 0, 1]) {
      const g = q.shift(s * w * 0.344, s ? -0.339 : 0, -s * Math.atan2(0.678, w * 0.312))
      const span = s ? Math.hypot(0.678, w * 0.312) : w * 0.376
      g.face(0, 0, base, span, dy, 0x5e6871, CURTAIN, 0, 0, 1, 1)
      g.box(0, 0.072, base, 0.089, 0.13, dy, col)
      for (let s of [-1, 1]) g.box(s * span * 0.401, 0.104, base, 0.147, 0.169, dy, col)
      for (let j of [-1, 1]) g.box(j * span * 0.47, 0.042, base, 0.132, 0.153, dy, col)
      g.box(0, 0.058, base, span + 0.076, 0.166, 0.57, accent, PANEL)
      for (let a of [0.071, 0.543, dy * 0.74, dy - 0.129])
        g.box(0, 0.137, base + a, span + 0.093, 0.128, 0.139, col)
    }
  }
  q.box(0, -0.46, y + h, w + 0.31, 1.76, 0.297, col)
}
function chagnot(f, shop, h) {
  const w = f.w
  f.box(0, 0.786, shop, w, 1.14, h - shop, 0xb17059, BRICK)
  const step = (w - 1.21) / 4
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * step
    oriel(f, x, 2.039, shop + 0.391, step - 0.714, h - shop - 1.81, 5, ivory, 0xc6ae94)
    f.box(x - step / 2, 1.44, shop, 0.34, 0.49, h - shop, pale, LIMESTONE)
    f.box(x, 2.03, shop - 0.26, step - 0.126, 1.51, 0.361, ivory)
  }
  f.box(0, 1.41, h - 1.21, w, 0.901, 1.32, 0xab9987, LIMESTONE)
  f.box(0, 1.49, h + 0.09, w + 0.37, 1.236, 0.226, ivory)
  fascia(f, 'chagnot', 0, 1.91, h - 1.108, w * 0.856, 1.17)
  f.box(0, 1.37, 3.72, w - 0.124, 0.783, 0.931, 0x143331)
  fascia(f, 'trois', 0, 1.787, 3.79, w * 0.64, 0.79)
  for (let i = -1; i <= 1; i++) {
    const g = f.shift((i * w) / 3, 0),
      a = w * 0.163
    g.b.quad(g.p(-a, 3.72, 0.74), g.p(a, 3.72, 0.74), g.p(a, 2.86, 3.5), g.p(-a, 2.86, 3.5), 0xa1292e)
    g.box(0, 3.51, 2.64, 2 * a, 0.086, 0.237, 0x991d27)
    g.face(0, 3.56, 2.67, 2 * a, 0.033, ivory)
  }
  terrace(f.shift(0, 4.31), 9, 0x97232b)
}

// Pixel breaks follow the masonry between openings, including the double porte cochère.
const elevationsByStyle = [
  [
    [4, 171, 323, 473, 623],
    [3, 194, 394, 625],
  ],
  [
    [631, 818, 974, 1124, 1251],
    [2, 186, 370, 625],
  ],
  [
    [3, 170, 322, 473, 624],
    [631, 823, 1017, 1250],
  ],
  [
    [630, 820, 971, 1120, 1251],
    [631, 829, 1030, 1251],
  ],
]
const newer = new Set([
  34364067, 34364213, 34364214, 34364215, 34364219, 34364234, 34364237, 34364235, 34407221, 21928454,
  34407225,
])
function apartment(f, id, h, glass) {
  const w = f.w,
    count = Math.max(1, Math.round(h / 3.21)),
    dy = h / count
  const bays = Math.max(1, Math.round(w / (glass ? 1.69 : 3.52))),
    dx = w / bays
  const trim = [0xd8d0c0, 0xe3dfd7, 0xb29781, 0x9a7561][id % 4]
  f.box(0, -0.16, 0, w, 0.71, h, trim, PANEL)
  for (let k = 0; k < count; k++) {
    const y = k * dy
    f.face(0, 0.214, y + 0.17, w, dy * 0.77, glass ? 0x8aaec1 : 0x829099, CURTAIN, 0, 0, bays, 1)
    f.box(0, 0.29, y + dy * 0.77, w, 0.28, dy * 0.23, glass ? 0xbfc8cd : trim, PANEL)
    if (!glass && k > 0 && w > 5.2) {
      const x = id % 2 ? -0.21 * w : 0.21 * w
      f.box(x, 0.665, y, w * 0.51, 1.07, 0.163, ivory)
      f.face(x, 1.196, y + 0.162, w * 0.5, 0.757, 0x7a909a, CURTAIN, 0, 0, Math.ceil(bays / 2), 1)
      f.box(x, 1.197, y + 0.924, w * 0.51, 0.074, 0.073, metal)
    }
  }
  for (let i = 0; i <= bays; i++)
    f.box(-w / 2 + i * dx, 0.276, 0, glass ? 0.108 : dx * 0.226, 0.303, h, glass ? 0xbfc9ce : trim, PANEL)
  f.box(0, 0.24, h - 0.041, w + 0.074, 0.56, 0.318, pale)
}
function frontage(f, id, h, top, depth, key) {
  if ([34404984, 34403781].includes(id)) {
    theatreFront(f, id, h, top, depth)
    return
  }
  const w = f.w,
    central = ['canonniers', 'carnot', 'roubaix', 'urbanistes'].includes(key)
  if (
    ['gambetta', 'sarrazins', 'postes', 'marche', 'guesde'].includes(key) &&
    w > 4 &&
    w < 19 &&
    id % 5 !== 0 &&
    h >= 7.3 &&
    h < 17
  ) {
    windows(f, id, h, 3 + (id % 4), false)
    attic(f, id, h, top, depth, id % 4 === 0)
    return
  }
  if (central && [34403012, 34403200, 34403014, 34403202, 34403196].includes(id)) {
    carnotResidence(f, id, h, top, depth)
    return
  }
  if (newer.has(id) || w > 24 || h > 18.7 || (h > 13 && top - h < 1.4)) {
    apartment(f, id, h, central)
    return
  }
  if (
    (central ||
      ['ouest', 'gambetta', 'marche', 'sarrazins', 'victor', 'leclerc', 'bigo', 'cormontaigne'].includes(
        key,
      )) &&
    w > 5 &&
    h >= 10 &&
    id % 3 !== 1
  ) {
    boulevardFront(f, id, h, top, depth, key)
    return
  }
  const style = (id + Math.floor(id / 13)) % 4
  const [u, v] = elevationsByStyle[style]
  const n = Math.max(1, Math.round(w / 2.49)),
    dx = w / n,
    levels = Math.max(1, Math.round(h / 3.51))
  const gf = levels === 1 ? h : (h / (levels + 0.21)) * 1.21,
    dy = (h - gf) / Math.max(1, levels - 1)
  const col = colours[id % colours.length],
    trim = style === 2 ? 0xbfa793 : pale
  f.box(0, -0.115, 0, w, 0.61, h, trim, LIMESTONE)
  for (let k = 0; k < levels; k++) {
    const y = k ? gf + (k - 1) * dy : 0,
      ht = k ? dy : gf,
      row = k ? Number(k < levels - 1) : 2
    let i = 0
    while (i < n) {
      let bay = i % 4,
        step = 1
      if (k === 0) {
        if (style === 1) {
          if (i === 0 && n > 1) {
            bay = 0
            step = 2
          } else bay = 2 + (i % 2)
        } else if (style === 3) bay = i === 0 ? 0 : 1 + ((i - 1) % 3)
        else bay = i === (id % 2 ? n - 1 : 0) ? (id % 2 ? 3 : 0) : 1 + (i % 2)
      }
      const x = (i + step / 2) * dx - w / 2
      print(f, ESQUERMES, [u[bay], v[row], u[bay + step], v[row + 1]], y, ht, x, step * dx, 0.208, col)
      if (k > 0) {
        f.box(x, 0.244, y + 0.038, dx * 0.73, 0.298, 0.121, trim)
        if (style !== 2) f.box(x, 0.217, y + ht * 0.832, 0.211, 0.218, 0.287, ivory)
      }
      i += step
    }
    if (k) f.box(0, 0.245, y - 0.11, w, 0.259, 0.112, trim)
  }
  if (id % 7 === 0 && w >= 4.48 && levels >= 3)
    oriel(
      f,
      (id % 2 ? 1 : -1) * dx * (n - 1) * 0.5,
      1.02,
      gf + 0.1,
      Math.min(dx * 0.97, 2.64),
      dy * 1.86,
      2,
      ivory,
      pale,
    )
  if (id % 5 === 2 && levels > 1 && w >= 5.7) {
    f.box(0, 0.44, gf - 0.15, w * 0.82, 0.85, 0.183, ivory)
    rails(f, 0, 0.844, gf + 0.03, w * 0.82, 0.83)
  }
  if (w > 4.3 && id % 4 === 1) f.round(w / 2 - 0.168, 0.294, 0.167, 0.056, h - 0.419, 0x6c675e, 0.063, 6)
  if (w > 4.1 && id % 9 === 0 && key === 'isly') plaque(f, 'isly', w / 2 - 1.13, 0.3, 3.12)
  attic(f, id, h, top, depth, style === 2 || id % 9 === 0)
}

function carnotResidence(f, id, h, top, depth) {
  const w = f.w,
    dy = h / Math.round(h / 3.48),
    n = Math.max(1, Math.round(w / 3.32)),
    dx = w / n
  const trim = id % 2 ? 0xe2c8a1 : 0xf5ecda
  f.box(0, -0.163, 0, w, 0.78, h, trim, LIMESTONE)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * dx - w / 2,
      wide = j % 4 === 0 || j % 4 === 3
    if (wide) f.box(x, 0.283, 0, dx - 0.1, 0.247, h, 0xcba975, BRICK)
    for (let k = 0; k < Math.round(h / dy); k++) {
      const y = k * dy,
        z = wide ? 0.43 : 0.251
      const a = wide ? 0.812 : 0.581
      f.face(x, z, y + 0.453, dx * a, dy * 0.686, 0x879297, CURTAIN, 0, 0, 2, 1)
      f.box(x, z + 0.069, y + 0.376, dx * a + 0.243, 0.285, 0.152, ivory)
      f.box(x, z + 0.065, y + 0.392, 0.091, 0.181, dy * 0.713, ivory)
      if (wide && k > 0) {
        f.box(x, 0.697, y + 0.23, dx + 0.006, 1.006, 0.218, trim)
        for (let t of [0.51, 0.712, 1.274]) f.face(x, 1.209, y + t, dx, 0.064, metal)
        for (let t of [-0.463, 0, 0.463]) f.face(x + t * dx, 1.213, y + 0.41, 0.059, 0.883, metal)
      }
    }
  }
  f.box(0, 0.298, h - 0.32, w, 0.837, 0.438, ivory)
  if (top - h > 2.1) attic(f, id, h, top, depth, false)
}

// Residential elevations around the former port and the Esplanade.
function residence(f, id, h, key) {
  const w = f.w,
    plain = key === 'cour',
    classic = !plain && (id % 4 === 0 || id === 34401559)
  const tone = classic ? colours[id % 6] : pale,
    trim = ivory
  const bays = Math.max(1, Math.round(w / (plain ? 3.49 : 2.68))),
    step = w / bays
  const floors = Math.max(1, Math.round(h / (plain ? 3.9 : 3.61))),
    dy = h / floors
  f.box(0, -0.14, 0, w, 0.78, h, tone, classic ? LIMESTONE : BRICK)
  f.box(0, 0.26, 0, w, 0.17, 0.77, 0x9c968c, LIMESTONE)
  for (let j = 0; j < floors; j++) {
    const y = j * dy
    f.box(0, 0.317, y + 0.58, w, 0.213, 0.135, trim)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * step,
        door = j === 0 && i === id % bays,
        sill = door ? 0.18 : 0.87
      const height = dy - sill - 0.57,
        wide = Math.min(step * 0.69, door ? 2.12 : 1.57)
      const c = door
        ? [0x353836, 0x4e2723, 0x394b49][id % 3]
        : [0x3a454d, 0x344047, 0x515b5a, 0x616665][(i * 13 + j * 7 + id) % 4]
      f.face(x, 0.299, y + sill - 0.085, wide + 0.27, height + 0.25, trim)
      f.face(x, 0.316, y + sill, wide, height, c)
      f.face(x, 0.332, y + sill, 0.091, height, door ? metal : trim)
      f.face(x, 0.344, y + sill + height * 0.68, wide, 0.087, trim)
      if (door) {
        f.box(x, 0.31, y + sill + height + 0.25, wide + 0.52, 0.52, 0.16, trim)
        for (let s of [-1, 1])
          f.face(x + s * wide * 0.245, 0.36, y + sill + 0.16, wide * 0.38, height * 0.48, 0x42352b)
      } else {
        f.box(x, 0.32, y + sill - 0.121, wide + 0.46, 0.42, 0.132, trim)
        if (!plain && j === 1 && w > 5 && id % 3 === 1) rails(f, x, 0.632, y + sill, wide + 0.28, 0.52)
        if (!plain) f.box(x, 0.336, y + sill + height - 0.04, 0.234, 0.24, 0.324, trim, 0, 0.41, 0.273)
      }
    }
  }
  if (!plain)
    for (let s of [-1, 1]) {
      f.box(s * (w / 2 - 0.127), 0.384, 0, 0.089, 0.12, h, 0x616159)
      if (id % 4 === 2)
        for (let y = 0.89; y < h - 0.42; y += 0.85) f.face(s * (w / 2 - 0.31), 0.371, y, 0.55, 0.32, trim)
    }
}

// Preserve the masonry and window rhythm of narrow houses, even on a long
// cadastral edge. The ground floor switches between residences and shops.
function historicFront(f, id, h, top, d, shops) {
  const w = f.w
  if (id === 34404308) {
    const cream = 0xeee9db,
      shutter = 0x57695b
    f.box(0, -0.06, 0, w, 0.84, h, cream, LIMESTONE)
    for (let y of [0.54, 3.87, h - 0.33]) f.box(0, 0.379, y, w, 0.458, 0.147, pale)
    for (let i = 0; i < 10; i++) {
      const x = ((i - 4.5) * w) / 10
      for (let j of [0, 1]) {
        const y = 0.79 + j * 3.34
        f.box(x, 0.41, y, 1.57, 0.22, 2.45, 0xb6b2a7)
        f.face(x, 0.539, y + 0.09, 1.32, 2.23, 0x2e373b)
        f.face(x, 0.552, y + 0.09, 0.075, 2.23, shutter)
        f.face(x, 0.556, y + 1.67, 1.31, 0.075, shutter)
        f.box(x, 0.469, y + 2.43, 1.78, 0.31, 0.163, ivory)
        if (j === 0) {
          f.face(x, 0.566, y + 0.09, 1.26, 2.21, shutter)
          for (let k = 0; k < 10; k++) f.face(x, 0.578, y + 0.26 + 0.19 * k, 1.25, 0.031, 0x374739)
        }
      }
    }
    f.box(-1.13, 0.55, 0.165, 2.98, 0.358, 3.49, metal)
    for (let i = -1; i <= 1; i += 2) {
      f.box(-1.13 + 1.53 * i, 0.68, 0.16, 0.26, 0.39, 3.56, 0x73736f)
      for (let y of [0.57, 1.77]) f.face(-1.13 + i * 0.62, 0.77, y, 1.05, 0.96, 0x474b47)
    }
    f.box(-1.13, 0.706, 3.67, 3.95, 0.59, 0.24, metal)
    f.face(-1.13, 1.02, 3.45, 0.25, 0.23, ivory)
    f.box(0, -5, h, w, 10.36, 5.6, 0xc0815b, TILE, w, 0.11)
    return
  }
  if ([34403347, 34403346, 34403179, 34403348].includes(id)) {
    const n = Math.max(1, Math.round(w / 3.13)),
      dx = w / n,
      ochre = 0xe1b659
    f.box(0, -0.11, 0, w, 0.82, h, ochre, LIMESTONE)
    for (let y of [0.43, 4.14, 4.77, h - 0.61, h - 0.22]) f.box(0, 0.31, y, w, 0.484, 0.146, 0xeac16a)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * dx
      arch(f, x, 0.416, 0.21, dx * 0.42, 2.31, 0.18, 0x954523)
      const height = h - 5.85
      f.box(x, 0.329, 5.14, dx * 0.684, 0.29, height, 0x934728)
      f.face(x, 0.493, 5.23, dx * 0.53, height - 0.19, metal)
      for (let k of [-1, 0, 1]) f.face(x + k * 0.262 * dx, 0.511, 5.23, 0.067, height - 0.19, 0xb36535)
      f.face(x, 0.523, 5.23 + height * 0.62, dx * 0.59, 0.071, ochre)
      for (let s of [-1, 1]) {
        f.box(x + s * dx * 0.407, 0.387, 4.91, 0.148, 0.319, height + 0.44, ochre)
        for (let y of [4.88, h - 0.93])
          f.box(x + s * dx * 0.407, 0.423, y, 0.36, 0.4, 0.22, 0xf7d581, 0, 0.53, 0.46)
      }
    }
    attic(f, id, h, top, d, false)
    return
  }
  if (shops && h > 6.9 && h < 21.6) windows(f, id, h, id % 7, true)
  else if (h > 18.5 && top - h < 2.18) {
    apartment(f, id, h, true)
    return
  } else {
    const n = Math.max(1, Math.round(w / 2.68)),
      dx = w / n
    const floors = Math.max(1, Math.round(h / 3.61)),
      dy = h / floors
    const style = id % 6,
      tone = colours[id % 6]
    f.box(0, -0.169, 0, w, 0.76, h, tone, style < 4 ? BRICK : LIMESTONE)
    for (let j = 0; j < floors; j++) {
      const y = j * dy
      f.box(0, 0.22, y + 0.221, w, 0.38, 0.124, pale)
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5 - n / 2) * dx,
          u = 155.25 * (i % 4),
          k = Math.min(1, floors - j - 1)
        if (style === 0 || style === 5)
          print(f, FLANDRE, [630 + u, 2, 785 + u, 285], y, dy, x, dx, 0.241, tone)
        else if (style === 1 || style === 3)
          print(f, FLANDRE, [3 + u, 631 + k * 174, 158 + u, 805 + k * 174], y, dy, x, dx, 0.241, tone)
        else
          print(
            f,
            BOULEVARD,
            [13 + (i % 4) * 152, k * 225 + 4, 163 + (i % 4) * 152, k * 225 + 226],
            y,
            dy,
            x,
            dx,
            0.241,
            tone,
          )
        f.face(x, 0.286, y + 0.22, dx * 0.73, 0.127, pale)
        if (i === id % n && j === 0) {
          const c = [0x4f3022, 0x36433d, 0x292e33, 0x552923][id % 4],
            w = Math.min(dx * 0.75, 1.69)
          f.box(x, 0.26, 0.128, w + 0.32, 0.34, dy - 0.46, ivory)
          f.face(x, 0.444, 0.145, w, dy - 0.65, c)
          f.face(x, 0.466, dy - 0.99, w - 0.19, 0.39, 0x252830)
          f.face(x, 0.49, 1.36, 0.071, 0.33, 0xdab46d)
        }
      }
    }
  }
  if (h > 7.4 && id % 9 === 3 && w > 4.67 && w < 11 && d >= 4.8) {
    const rise = Math.max(3.66, Math.min(6.4, top - h))
    const g = f.shift(0, -d * 0.5)
    g.box(0, 0, h, w, d, rise, 0x9d988c, SLATE, 0.1, d)
    for (let j = 0; j < 6; j++) {
      const width = w * (1 - j / 6),
        y = h + (j * rise) / 6
      f.box(0, 0.03, y, width, 0.69, rise / 6, pale, BRICK)
      f.box(0, 0.05, y + rise / 6, width + 0.15, 0.79, 0.105, pale)
    }
    f.face(0, 0.46, h + 0.18, 1.18, 1.88, metal)
    f.face(0, 0.49, h + 0.18, 0.083, 1.88, pale)
    f.face(0, 0.49, h + 1.3, 1.19, 0.081, pale)
  } else attic(f, id, h, top, d, id % 3 !== 1)
}

// Replace the generic storefront on the curved end bays and the long apartment block.
function theatreFront(f, id, h, top, depth) {
  const w = f.w,
    modern = id === 34404984,
    cornice = modern ? 0xf2e8d5 : ivory
  const step = w / Math.max(1, Math.round(w / (modern ? 4.81 : 3.17)))
  const count = Math.max(2, Math.round((h - 4.16) / 3.71)),
    dy = (h - 4.16) / count
  const brick = [34403780, 34403784, 34403787, 34403523, 34403524, 34403531].includes(id)
  f.box(0, -0.16, 0, w, 0.62, h, modern ? 0xcebba7 : colours[id % 6], brick ? BRICK : LIMESTONE)
  f.box(0, 0.155, 0.19, w, 0.331, 3.82, metal)
  for (let j = 0; j < w / step - 0.1; j++) {
    const x = -w / 2 + (j + 0.5) * step
    print(f, RETAIL, [668, 793, 903, 1248], 0.21, 3.55, x, step - 0.06, 0.354)
    f.box(x - 0.46 * step, 0.314, 0.16, 0.252, 0.424, 4.05, pale)
    for (let k = 0; k < count; k++) {
      const y = 4.16 + k * dy,
        span = Math.min(step * 0.684, modern ? 3.15 : 1.98),
        height = dy * 0.668
      const tone = [0x344049, 0x4f5659, 0x3c505c, 0x646c70][(j + 3 * k + id) % 4]
      f.face(x, 0.198, y + 0.43, span + 0.38, height + 0.35, cornice)
      sash(f, x, 0.222, y + 0.58, span, height, tone, modern ? ivory : metal, modern ? 4 : 3, modern ? 2 : 4)
      if (!modern) {
        for (const s of [-1, 1])
          f.box(x + s * (span / 2 + 0.114), 0.193, y + 0.494, 0.18, 0.246, height + 0.28, pale)
        f.box(x, 0.29, y + 0.415, span + 0.56, 0.473, 0.167, ivory)
        if ((k === count - 1 || k === 1) && w > 5) {
          archHead(f, x, 0.226, y + 0.58 + height, span / 2, 0.337, 0.149, pale, tone, 0.17, 9)
          f.box(x, 0.277, y + 0.242, span + 0.53, 0.716, 0.179, ivory)
          rails(f, x, 0.621, y + 0.387, span + 0.39, 0.747)
        }
      }
    }
  }
  for (let i = 0; i <= count; i++) {
    const y = 4.16 + i * dy
    f.box(0, 0.233, y - 0.193, w + 0.069, modern ? 1.81 : 0.553, 0.218, cornice)
    if (modern && i < count) {
      const n = Math.ceil(w / 0.196)
      for (let k = 0; k < n; k++) f.face((k / n - 0.5) * w, 1.08, y, 0.047, 0.897, 0x41586a)
      f.box(0, 1.08, y + 0.897, w, 0.071, 0.082, 0x405267)
    }
  }
  if (w > 5 && id % 3 !== 0 && !modern) f.box(0, 0.718, 3.11, w - 0.36, 1.31, 0.438, canvas[id % 5])
  if (!modern && ![34403781, 34403743].includes(id)) attic(f, id, h, top, depth, false)
}

// Shopfronts below the taller apartment houses in the centre. Keep the
// recessed lintels, returning balconies and tiled piers legible at street level.
function centreFront(f, id, h, top, depth, details) {
  const w = f.w
  const maertens = f.x < -98 && f.x > -177 && f.z > 282 && f.z < 482
  const retail = f.x > 10 || f.z < 260
  if (h < 8 || w < 3.15) {
    southernFront(f, id, h, top, depth, retail, false, details)
    return
  }
  if (h < 18 && w < 22) {
    if (id % 4 === 0 || !retail) {
      windows(f, id, h, id % 6, !retail)
      attic(f, id, h, top, depth, id % 3 === 0)
    } else theatreFront(f, id, h, top, depth)
    return
  }
  const shop = retail ? 4.36 : 3.63
  const levels = Math.max(1, Math.round((h - shop) / 3.19)),
    dy = (h - shop) / levels
  const n = Math.max(1, Math.round(w / (maertens ? 3.88 : 3.32))),
    dx = w / n
  const brick = id % 3 !== 2 && id !== 34399447
  const color = brick ? [0x9f503c, 0xb67351, 0xa4624c, 0xc48c68][id % 4] : 0xd5c9b3
  f.box(0, -0.2, 0, w, 0.67, h, color, brick ? BRICK : LIMESTONE)
  f.box(0, 0.151, 0.12, w, 0.24, 0.54, 0x86807a)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n * 0.5) * dx
    if (retail) {
      print(f, RETAIL, [668, 793, 903, 1248], 0.26, shop - 0.71, x, dx - 0.11, 0.295)
      f.box(x, 0.24, shop - 0.76, dx, 0.58, 0.61, canvas[id % 5])
    } else {
      const entrance = i === Math.floor(n / 2)
      sash(f, x, 0.29, entrance ? 0.22 : 0.81, dx * 0.75, entrance ? 3 : 2.27, 0x344348, metal, 4, 2)
      if (entrance) f.box(x, 0.59, 3.21, dx + 0.15, 1.45, 0.19, ivory)
    }
    f.box(x - dx * 0.5 + 0.08, 0.18, 0, 0.24, 0.53, h - 0.08, brick ? 0xd9c9b0 : ivory)
    for (let k = 0; k < levels; k++) {
      const y = shop + k * dy
      const balcony = maertens ? i % 3 !== 1 : k % 3 === 0 && n >= 3
      const width = dx * (maertens ? 0.83 : 0.7)
      const base = y + (balcony ? 0.28 : 0.73)
      const height = y + dy - 0.45 - base
      f.face(x, 0.169, base - 0.11, width + 0.25, height + 0.26, 0x514a43)
      sash(
        f,
        x,
        0.184,
        base,
        width,
        height,
        [0x45525c, 0x35444d, 0x596166, 0x474c4e][(id + i + k) % 4],
        ivory,
        3,
        2,
      )
      f.box(x, 0.26, base - 0.114, width + 0.22, 0.36, 0.133, ivory)
      if (balcony) {
        f.box(x, 0.61, y + 0.07, dx, 1.22, 0.18, ivory)
        f.box(x, 1.17, y + 0.24, dx - 0.06, 0.12, 0.58, brick ? 0xb4a591 : 0x81919c)
        f.box(x, 1.17, y + 1.12, dx, 0.08, 0.081, metal)
        for (let s of [-1, 1]) f.box(x + s * (dx * 0.5 - 0.052), 0.68, y + 0.22, 0.081, 1.03, 0.87, pale)
      } else if ((i + k + id) % 7 === 0) f.face(x, 0.236, y + dy - 0.94, width, 0.52, 0x988776)
    }
  }
  for (const y of [shop - 0.18, h - 0.37, h - 0.03]) f.box(0, 0.21, y, w + 0.09, 0.67, 0.21, ivory)
  if (top - h > 2.4) attic(f, id, h, top, depth, false)
  else {
    f.box(0, -0.18, h, w, 0.31, 0.51, 0x817667)
    if (w > 9 && depth > 5) {
      f.box(0, -3.41, h, 3.1, 2.72, 0.98, 0xaaa59d)
      for (let i = -1; i <= 1; i++) f.box(i * 0.92, -3.41, h + 0.99, 0.75, 1.73, 0.14, metal)
    }
  }
}
