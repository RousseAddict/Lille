import { writeFileSync } from 'node:fs'
import { neighbourhood, insideWazemmes } from '../src/southernStreets.js'
import { parkStreets, parkCorridors } from '../src/parkStreets.js'
import { centralLanes } from '../src/centralLanes.js'
import { axes } from '../src/streetAxes.js'
import { extension } from '../src/routes.js'
import { insideOldTown, oldStreets } from '../src/oldStreets.js'

// Retain street-facing edges in the surveyed footprints. Probe adjoining
// polygons before adding a façade, so party walls stay inside the block.
export function historicEdges(buildings, simplify, detailed, roofs) {
  const theatre = [
    { name: 'Boulevard Carnot', points: extension.carnot },
    { name: 'Rue Léon Trulin', points: extension.trulin },
    {
      name: 'Rue des Bons Enfants',
      points: [
        [120, -116],
        [125, -104],
        [168, -81],
      ],
    },
    {
      name: 'Rue Anatole France',
      points: [
        [143, -35],
        [154, -30],
        [158, -30],
        [189, -35],
        [209, -39],
      ],
    },
  ]
  const insideParkQuarter = (x, z) => x >= 60 && x < 705 && z >= 850 && z < 1542
  const retailArea = (x, z) =>
    x > -648 && x < 492 && (z > -24 || (x < -68 && x > -440 && z > -194)) && z < 786
  const retailNames = new Set(centralLanes.map((s) => s.name))
  const faubourg = (x, z) => x > -2800 && x < -2200 && z > 2010 && z < 2360
  const nearPort = (x, z) => x >= -2550 && x <= -1515 && z > 690 && z < 2190
  // Detached blocks set back behind gardens need elevations on all sides.
  const freeStanding = new Set([
    34372146, 34372142, 34398263, 34398194, 34398192, 34398182, 34372139, 34376410, 34376382, 34373424,
    20186831, 34373423, 34373420, 34373425, 34378837, 34366308, 34363982, 34363605, 34363602, 34363166,
    19616278, 34367207, 34367210, 34367206, 11202958,
  ])
  const ramadier = new Set([34407180, 34407199, 34407189, 34407196, 34407155, 34407162, 34407190, 34407181])
  const nearPalais = (x, z) =>
    (x > 443 && x < 1190 && z > 144 && z < 850) || (x > 635 && x < 905 && z > -638 && z < -264)
  const nearBasin = (x, z) => x >= -894 && x <= -392 && z >= -228 && z <= 235
  const surroundings = []
  for (const [name, lines] of axes) {
    if (!/^(Rue |Square |Boulevard |Place |Quai |Cour |Passage |Façade |Avenue Foch)/.test(name)) continue
    for (const [, ...xy] of lines) {
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      if (points.some(([x, z]) => nearPort(x, z) || faubourg(x, z) || nearBasin(x, z)))
        surroundings.push({ name, points })
    }
  }
  const lots = [],
    cells = new Map(),
    grid = (x, z) => Math.floor(x / 15) * 200 + Math.floor(z / 15)
  function index(map, x0, z0, x1, z1, val) {
    for (let i = Math.floor(x0 / 15); i <= Math.floor(x1 / 15); i++)
      for (let j = Math.floor(z0 / 15); j <= Math.floor(z1 / 15); j++) {
        const k = i * 200 + j
        if (!map.has(k)) map.set(k, [])
        map.get(k).push(val)
      }
  }
  for (const { id, geometry, properties: p } of buildings.values())
    for (const poly of geometry.coordinates) {
      // An overhead link has no party wall at pavement level.
      if (id === 'batiment.19708564') continue
      const [lon, lat] = poly[0][0]
      if (lon < 3.023 || lon > 3.081 || lat < 50.614 || lat > 50.651) continue
      const t = simplify(poly[0]).map(({ x, y }) => [x / 10, y / 10])
      if (t.length < 3) continue
      const xs = t.map((a) => a[0]),
        zs = t.map((a) => a[1])
      index(cells, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), t)
      if (
        detailed.has(id) ||
        roofs.has(id) ||
        !t.some(
          ([x, z]) =>
            insideOldTown(x, z) ||
            insideParkQuarter(x, z) ||
            faubourg(x, z) ||
            nearPort(x, z) ||
            nearPalais(x, z) ||
            nearBasin(x, z) ||
            retailArea(x, z) ||
            (x >= -671 && x <= -550 && z >= 351 && z <= 631) ||
            (z > 620 && z < 2555 && x > -1520 && x < 1010) ||
            (x > 104 && x < 686 && z < 0 && z > -720),
        )
      )
        continue
      const h = p.hauteur || 3.3 * (p.nombre_d_etages || 2)
      if (h < 4.2) continue
      if (t.reduce((s, [x, y], i) => s + x * t[(i + 1) % t.length][1] - y * t[(i + 1) % t.length][0], 0) > 0)
        t.reverse()
      lots.push({
        id,
        h: +h.toFixed(1),
        top: Math.round(p.altitude_maximale_toit - p.altitude_minimale_sol),
        t,
      })
    }
  const streets = new Map()
  for (let { name, points } of [...surroundings, ...oldStreets, ...theatre, ...parkStreets, ...neighbourhood])
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      index(streets, Math.min(x, u) - 35, Math.min(z, v) - 35, Math.max(x, u) + 35, Math.max(z, v) + 35, {
        x,
        z,
        dx: u - x,
        dz: v - z,
        name,
      })
    }
  function blocked(x, z) {
    return cells.get(grid(x, z))?.some((t) => {
      let inside = false
      for (let i = 0, j = t.length - 1; i < t.length; j = i++) {
        const [a, b] = t[i],
          [u, v] = t[j]
        if (b > z != v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
      }
      return inside
    })
  }
  const groups = {}
  for (let { t, h, id, top } of lots) {
    for (let i = 0; i < t.length; i++) {
      const [a, b] = t[i],
        [u, v] = t[(i + 1) % t.length],
        cx = (a + u) / 2,
        cz = (b + v) / 2,
        w = Math.hypot(u - a, v - b)
      if (w < 2.61) continue
      const nx = (b - v) / w,
        nz = (u - a) / w
      if (blocked(cx + nx * 0.8, cz + nz * 0.8)) continue
      let street,
        dist = 33
      for (let { x, z, dx, dz, name } of streets.get(grid(cx, cz)) || []) {
        const t = Math.max(0, Math.min(1, ((cx - x) * dx + (cz - z) * dz) / (dx * dx + dz * dz)))
        const px = x + t * dx - cx,
          pz = z + t * dz - cz,
          r = Math.hypot(px, pz)
        if (r < dist && px * nx + pz * nz > r * 0.34) {
          street = name
          dist = r
        }
      }
      const housing = ramadier.has(+id.slice(9))
      const palais = nearPalais(cx, cz)
      const detached = freeStanding.has(+id.slice(9))
      if (detached && !street)
        street = cx > 0 ? 'Place Déliot' : cz < 1500 ? 'Rue des Frères Vaillant' : 'Boulevard de Metz'
      const stations = /^(Rue des Stations|Rue des Frères Vaillant|Rue de la Tranquillité|Rue d’Antin)$/.test(
        street,
      )
      const metz =
        cx >= -2450 &&
        cx < -1020 &&
        cz > 1670 &&
        cz < 2180 &&
        (cz > 1805 + 0.195 * (cx + 2100) || /Metz|Verhaeren|Beethoven|Tacq|Lamaze|Léon Blum/.test(street))
      const boulevard = street === 'Boulevard Carnot'
      const park = street in parkCorridors
      const centre = retailArea(cx, cz) && retailNames.has(street)
      const bassee =
        faubourg(cx, cz) ||
        (nearPort(cx, cz) &&
          /de la Bassée|Musset|Casimir Delavigne|Bonte-Pollet|de la Moselle|Canteleu|Grande Brasserie|Square d’Espagne|Square du Portugal|Halévy|Alfred de Vigny|Edmond Bailleux|de la Concorde/.test(
            street,
          ))
      const wault =
        nearBasin(cx, cz) &&
        /Barre|Macquart|Vauban|Liberté|Saint-Martin|Wault|Halloterie|Gros Ger|Baignerie|Dutilleul|Foch|Daubenton|Esplanade|du Quai|Citadelle/.test(
          street,
        )
      const southern =
        !park &&
        street &&
        ((cz > 620 && cx > -1520) || /Masséna|Faisan|Puebla|Boucher de Perthes/.test(street))
      const wz = insideWazemmes(cx, cz)
      const theatreArea = theatre.some((row) => row.name === street)
      const exposed = housing || (palais && h >= 8)
      if (
        !exposed &&
        (!street ||
          (!detached &&
            dist > (boulevard || metz || stations || palais ? 30 : park ? 19 : 16) &&
            !/Place|Avenue|Terrasse|Square/.test(street)))
      )
        continue
      if (
        !housing &&
        !palais &&
        !stations &&
        !metz &&
        !centre &&
        !bassee &&
        !wault &&
        !southern &&
        !park &&
        !theatreArea &&
        !t.some(([x, z]) => insideOldTown(x, z))
      )
        continue
      let d = 0
      while (d < 11 && blocked(cx - nx * (d + 1), cz - nz * (d + 1))) d++
      if (!d) continue
      const key =
        (housing
          ? 'ramadier'
          : palais && !centre
            ? 'palais'
            : stations
              ? 'stations'
              : metz
                ? 'metz'
                : centre
                  ? 'centre'
                  : bassee
                    ? 'bassee'
                    : wault
                      ? 'bassin'
                      : park
                        ? cz > 1520 || cx < 0
                          ? 'southAxis'
                          : 'park'
                        : southern
                          ? wz
                            ? 'waz'
                            : 'moulins'
                          : 'lot') +
        (Math.floor((cx + (bassee || metz || stations ? 2550 : 1580)) / 160) * 32 +
          Math.floor((cz + 1450) / 160))
      const shops =
        /Masséna|Faisan|Puebla|Meuniers|Littre|Racine|Marché|Artois|Fontenoy|Postes|Gambetta|Sarrazins|Guesde|Arras|Douai|Strasbourg/.test(
          street,
        ) ||
        /Saint-André|Royale|Peuple-Belge|Basse|Courtrai|Thiers|Concert|Tours|Chats Bossus|Arts|Jacques|Gand|Metz|Lepelletier|Jemmapes|Pont-Neuf|Colas|Voltaire|Masurel/.test(
          street,
        )
      ;(groups[key] ??= []).push([
        +id.slice(9),
        a,
        b,
        u,
        v,
        h,
        top,
        d,
        centre ? 1 : boulevard ? 2 : theatreArea ? 3 : shops ? 1 : 0,
      ])
      roofs.add(id)
    }
  }
  const rows = Object.values(groups).flat()
  console.log(
    oldStreets.length,
    'old town sections plus',
    parkStreets.length,
    'main routes plus',
    neighbourhood.length,
    'southern street sections,',
    rows.length,
    'frontages on',
    new Set(rows.map((row) => row[0])).size,
    'buildings',
  )
  const data = Object.entries(groups)
    .map(
      ([k, a]) =>
        (k.includes('-') ? JSON.stringify(k) : k) + ':[' + a.map((x) => JSON.stringify(x)).join(',\n') + ']',
    )
    .join(',\n')
  writeFileSync(
    'src/oldBlocks.js',
    '// IGN BD TOPO. Generated by scripts/oldTown.mjs, grouped by 160 m grid square.\nexport const oldBlocks={\n' +
      data +
      '\n}\n',
  )
  return rows
}
