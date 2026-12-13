// Centres and orientations from BD TOPO and the orthophoto. Dimensions
// describe planted interiors, excluding the pavements along each street.
// Name, east, south, bearing, width, depth, garden feature.
export const gardens = [
  ['Square Édouard Lalo', -1700, 1977, 0.28, 25, 38, 'play'],
  ['Square Albert Samain', -1515, 2021, 0.215, 114, 26, 'avenue'],
  ['Square Paul Cézanne', -1331, 2057, 0.21, 26, 31, 'lawn'],
  ['Square Dutilleul', -563, 62, 0.789, 125, 38, 'pool'],
  ['Square Foch', -451, 171, 0.789, 140, 39, 'statue'],
  ['Square du Maréchal Birdwood', -1172, 802, -0.6, 56, 52, 'lawn'],
  ['Square Henri Ghesquière', -875, 1467, -0.283, 39, 166, 'avenue'],
  ['Square d’Armentières', -1327, 109, -0.32, 49, 43, 'play'],
  ['Square des Sarrazins', -1137, 1406, -0.24, 62, 66, 'play'],
  ['Square Germaine Tillion', 608, 303, 0.52, 63, 24, 'lawn'],
  ['Square Saint-Joseph', 104, -578, 0.56, 23, 14, 'pocket'],
  ['Square du Ramponneau', -729, -267, 0.19, 25, 38, 'lawn'],
  ['Square du Réduit', 557, 808, -0.26, 94, 18, 'avenue'],
  ['Square de Copenhague', 1055, -240, 0.26, 21, 39, 'lawn'],
  ['Square Trévise', 715, 1625, -0.41, 38, 29, 'play'],
  ['Square Morisson', -161, 292, 0.55, 33, 10, 'pocket'],
  ['Square Daubenton', -831, -80, -0.824, 58, 27, 'lawn'],
  ['Square Desrousseaux', 497, 584, -0.43, 41, 32, 'lawn'],
]
const sites = gardens.map(([, x, z, a, w, d]) => [x, z, Math.cos(a), Math.sin(a), w * 0.5, d * 0.5])
export function plantedGarden(x, z) {
  if (Math.abs(x + 962) < 100 && Math.abs(z - 318) < 100) {
    const dx = x + 996.26,
      dz = z - 285.68
    if (Math.abs(dx * 0.645 - dz * 0.764) < 35 && Math.abs(dx * 0.764 + dz * 0.645 - 43) < 65) return true
  }
  for (const [u, v, c, s, w, d] of sites) {
    if (Math.abs(x - u) + Math.abs(z - v) > 166) continue
    if (Math.abs(c * (x - u) + s * (z - v)) < w && Math.abs(c * (z - v) - s * (x - u)) < d) return true
  }
  return false
}
