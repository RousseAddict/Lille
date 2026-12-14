import { palaisStreets } from './palaisStreets.js'
import { centralLanes } from './centralLanes.js'
import { axes } from './streetAxes.js'
import { ROAD, SETTS } from './geometry.js'

// The two sides of the métro viaduct are separate carriageways.
export const southernAxes = [
  [
    'strasbourg',
    3.41,
    8.83,
    [
      [-915, 2100],
      [-885, 2104],
      [-879, 2100],
      [-871, 2100],
      [-751, 2111],
      [-706, 2116],
      [-663, 2120],
      [-624, 2123],
      [-546, 2129],
      [-451, 2137],
      [-381, 2143],
      [-325, 2147],
      [-299, 2150],
      [-207, 2159],
      [-193, 2160],
      [-181, 2156],
    ],
  ],
  [
    'strasbourgSud',
    3.09,
    8.6,
    [
      [-885, 2104],
      [-812, 2112],
      [-723, 2121],
      [-693, 2126],
      [-662, 2129],
      [-637, 2137],
      [-581, 2141],
      [-506, 2148],
      [-455, 2153],
      [-365, 2160],
      [-332, 2164],
      [-251, 2174],
      [-183, 2187],
    ],
  ],
  [
    'alsace',
    3.21,
    8.49,
    [
      [-139, 2166],
      [-134, 2163],
      [-128, 2161],
      [-119, 2161],
      [-54, 2160],
      [6, 2162],
      [179, 2160],
      [238, 2159],
      [405, 2150],
      [573, 2118],
      [580, 2115],
      [639, 2105],
      [710, 2093],
    ],
  ],
  [
    'alsaceSud',
    3.17,
    8.36,
    [
      [-147, 2190],
      [-136, 2193],
      [-119, 2195],
      [-59, 2194],
      [1, 2182],
      [19, 2178],
      [206, 2174],
      [238, 2173],
      [418, 2163],
      [578, 2143],
      [647, 2131],
      [716, 2117],
    ],
  ],
  [
    'belfort',
    3.1,
    7.23,
    [
      [710, 2093],
      [814, 2059],
      [875, 2036],
      [908, 2023],
      [961, 1993],
    ],
  ],
  [
    'belfortSud',
    3.21,
    7.36,
    [
      [716, 2117],
      [866, 2058],
      [920, 2040],
      [965, 2014],
    ],
  ],
  [
    'fernig',
    2.82,
    5.44,
    [
      [580, 2115],
      [575, 2083],
      [603, 2078],
      [632, 2074],
      [639, 2105],
    ],
  ],
  [
    'mulhouse',
    2.73,
    6.11,
    [
      [484, 2005],
      [530, 2051],
      [575, 2083],
    ],
  ],
  [
    'thumesnil',
    2.76,
    6.7,
    [
      [247, 2026],
      [241, 2092],
      [238, 2132],
      [238, 2159],
      [238, 2173],
      [237, 2280],
    ],
  ],
  [
    'febvrier',
    3.38,
    6.2,
    [
      [-181, 2156],
      [-172, 2150],
      [-163, 2149],
      [-156, 2150],
      [-147, 2154],
      [-142, 2160],
      [-139, 2166],
      [-138, 2174],
      [-142, 2184],
      [-147, 2190],
      [-155, 2195],
      [-164, 2197],
      [-171, 2196],
      [-179, 2191],
      [-183, 2187],
      [-187, 2177],
      [-186, 2168],
      [-185, 2164],
      [-181, 2156],
    ],
  ],
  [
    'febvrierNord',
    2.61,
    5.1,
    [
      [-207, 2159],
      [-202, 2151],
      [-196, 2136],
      [-192, 2133],
      [-170, 2121],
      [-163, 2120],
      [-152, 2121],
      [-137, 2127],
      [-125, 2154],
      [-119, 2161],
    ],
  ],
  [
    'bapaume',
    2.31,
    5.36,
    [
      [-192, 2133],
      [-172, 2150],
    ],
  ],
  [
    'artoisSud',
    2.31,
    5.36,
    [
      [-163, 2120],
      [-163, 2138],
      [-163, 2149],
    ],
  ],
  [
    'jussieu',
    3.14,
    6.8,
    [
      [-155, 2195],
      [-139, 2210],
      [-127, 2228],
      [-118, 2246],
      [-104, 2278],
    ],
  ],
  [
    'pontArras',
    3.21,
    6.86,
    [
      [-32, 2282],
      [-41, 2311],
      [-44, 2324],
      [-48, 2336],
    ],
  ],
  [
    'faubourgArras',
    4.61,
    8.67,
    [
      [-48, 2336],
      [-51, 2344],
      [-59, 2396],
      [-60, 2433],
      [-62, 2536],
    ],
  ],
  [
    'porteDouai',
    4.31,
    8.74,
    [
      [710, 2093],
      [716, 2117],
      [740, 2230],
      [756, 2315],
      [781, 2424],
    ],
  ],
  [
    'porteDorez',
    2.79,
    6.21,
    [
      [-992, 2084],
      [-1001, 2084],
      [-1002, 2084],
      [-1012, 2083],
      [-1061, 2073],
      [-1120, 2061],
      [-1173, 2051],
    ],
  ],
].map(([name, r, w, points]) => ({ name, radii: [r, w, ROAD], points }))

const boundary = [
  [-1460, 1230],
  [-1252, 1004],
  [-840, 758],
  [-623, 661],
  [-460, 778],
  [-216, 985],
  [-121, 1068],
  [47, 1208],
  [240, 1368],
  [107, 1539],
  [-201, 1711],
  [-575, 1909],
  [-947, 2055],
  [-1186, 1782],
  [-1376, 1576],
]
export function insideWazemmes(x, z) {
  let inside = false
  for (let i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
    const [a, b] = boundary[i],
      [u, v] = boundary[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
  }
  return inside
}

const trunks =
  /^(Rue (des Postes|de Wazemmes|des Sarrazins|Jules Guesde|d’Arcole|Léon Gambetta|de Solférino|Solférino|Nationale|d’Arras|de Douai|de Mulhouse)|Boulevard (Victor Hugo|Montebello|de la Liberté)|Place de la Nouvelle Aventure)$/
export const neighbourhood = [...centralLanes, ...palaisStreets]
for (const [name, lines] of axes) {
  if (
    /^(Rue des Stations|Rue des Frères Vaillant|Rue d’Antin|Rue de la Tranquillité|Port fluvial · (2ᵉ Avenue|3ᵉ Avenue|10ᵉ Rue))$/.test(
      name,
    )
  ) {
    for (const [, ...xy] of lines) {
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      const port = name.startsWith('Port')
      neighbourhood.push({
        name,
        points,
        radii: port
          ? [3.58, 6.52, ROAD]
          : name === 'Rue des Stations'
            ? [3.03, 5.92, ROAD]
            : [2.51, 5.27, ROAD],
      })
    }
    continue
  }
  if (name === 'Boulevard de Metz') {
    for (const [, ...xy] of lines) {
      // Porte Dorez already supplies the inbound lane at the interchange.
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      if (xy[0] >= -1003 || xy[0] === -1058) continue
      if (xy[0] === -1222) points.length = 3
      if (xy[0] === -1190) points.length = 2
      const access = points.some(([x, z]) => z > 1990 + (x + 1580) * 0.21)
      neighbourhood.push({ name, points, radii: access ? [2.64, 5.45, ROAD] : [3.52, 7.31, ROAD] })
    }
    continue
  }
  if (
    /^(Avenue (Beethoven|Verhaeren)|Square (Albert Samain|Édouard Lalo|Frédéric Chopin)|Rue (du Professeur Lamaze|Léon Blum)|Allée Arc-en-Ciel)$/i.test(
      name,
    )
  ) {
    for (const [rank, ...xy] of lines) {
      if (xy[0] > -1000 || xy[1] < 1700 || (xy[0] === -2030 && xy[1] === 1845)) continue
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      neighbourhood.push({
        name,
        points,
        radii: rank === 0 ? [1.62, 2.42, SETTS] : rank === 2 ? [3.69, 7.3, ROAD] : [2.38, 5.3, ROAD],
      })
    }
    continue
  }
  if (!/^(Rue |Impasse |Place |Boulevard |Avenue |Allée |Cour |Cité |Passage |Square |Parvis )/.test(name))
    continue
  if (
    /Boulevard (de Strasbourg|de Belfort|d’Alsace|de la Liberté)|Rue (de Thumesnil|de Cambrai|de Maubeuge|Jean Bart|Gosselet|Malus|de Bruxelles|de la Bascule)|Place Fernig|Place Jacques Febvrier/.test(
      name,
    )
  )
    continue
  if (name === 'Rue Jean Sans Peur') continue
  if (name === 'Parvis Guy Debeyre') {
    for (const [, ...xy] of lines)
      neighbourhood.push({
        name,
        points: Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2)),
        radii: [1.6, 3.65, SETTS],
      })
    continue
  }
  // Keep the two carriageways and the slip roads as separate IGN lines.
  if (name === 'Boulevard de la Moselle') {
    for (const [, ...xy] of lines) {
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      if (
        points[0][0] === -2231 ||
        points[0][0] === -2240 ||
        points[0][0] === -2296 ||
        points[0][0] === -2338
      )
        continue
      neighbourhood.push({ name, points, radii: [4.51, 8.35, ROAD] })
    }
    continue
  }
  if (name === 'Avenue Foch' || /^Square (d’Espagne|du Portugal|Rameau|Dutilleul|Daubenton)$/.test(name)) {
    for (const [rank, ...xy] of lines) {
      const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
      if (name === 'Avenue Foch' && points[0][0] > 0) continue
      neighbourhood.push({ name, points, radii: rank >= 2 ? [3.24, 6.9, ROAD] : [2.34, 5.18, ROAD] })
    }
    continue
  }
  // Include both banks of Rue Masséna up to Place de Strasbourg. The
  // surveyed Rue Ratisbonne loop supplies the link between the two ends.
  const massena = /^(Rue Masséna|Rue Boucher de Perthes|Rue de Puebla|Rue du Faisan)$/.test(name)
  const trunk = trunks.test(name)
  for (const [rank, ...xy] of lines) {
    const major = /Boulevard|Montebello|Victor Hugo|Solférino/.test(name)
    const court = name === 'Cour Villa Camille' || name === 'Cour Mignot' || name === 'Cité Vantorhoudt'
    const r = major ? 5.7 : rank >= 2 ? 3.17 : rank === 0 ? 1.34 : 2.31
    const radii = court
      ? [1.24, 1.89, SETTS]
      : name === 'Rue des Postes'
        ? [3.188, 7.431, ROAD]
        : [r, major ? 12.46 : rank === 0 ? 2.51 : 5.7, rank === 0 ? SETTS : ROAD]
    let points = [],
      existing
    function emit() {
      if (points.length > 1) neighbourhood.push({ name, points, radii, existing })
      points = []
    }
    for (let j = 2; j < xy.length; j += 2) {
      const x = (xy[j] + xy[j - 2]) / 2,
        z = (xy[j + 1] + xy[j - 1]) / 2
      if (
        x < -1470 ||
        x > 910 ||
        (!massena && z < 652) ||
        z > 2161 ||
        (!massena &&
          !insideWazemmes(x, z) &&
          !(x > -680 && x < 865 && z >= 1519 && z < 2156) &&
          !(x > -1284 && x < -660 && z > 1786 && z < 2070))
      ) {
        emit()
        continue
      }
      if (
        (name === 'Rue d’Artois' && z > 2120) ||
        (name === 'Rue de Bapaume' && z > 2133) ||
        Math.hypot(x + 953.5, z - 2094) < 55 ||
        (z > 2100 && /Accès|Sortie|Bretelle/.test(name))
      ) {
        emit()
        continue
      }
      const covered =
        trunk &&
        !(
          (name === 'Rue de Wazemmes' && x > 206) ||
          (name === 'Rue des Sarrazins' && x < -1239 && z < 1397) ||
          (name === 'Rue Léon Gambetta' && x < -1297)
        )
      if (covered !== existing) emit()
      existing = covered
      if (!points.length) points.push(xy.slice(j - 2, j))
      const prev = points.at(-1)
      if (prev[0] !== xy[j] || prev[1] !== xy[j + 1]) points.push(xy.slice(j, j + 2))
    }
    emit()
  }
}
