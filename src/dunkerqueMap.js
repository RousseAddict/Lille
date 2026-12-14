// East, south and deck elevation. The 10e Rue du Port runs under the
// eastern abutment. Neither it nor the towpath is a level intersection.
export const portSpan = [
  [-2228, 530, 0.223],
  [-2220, 549, 0.23],
  [-2216, 556, 0.25],
  [-2210, 568, 1.38],
  [-2207, 575, 2.065],
  [-2202, 584, 2.967],
  [-2198, 592, 3.81],
  [-2195.5, 596.3, 4.25],
  [-2191, 602, 4.86],
  [-2187, 606, 5.317],
  [-2184, 609, 5.63],
  [-2178, 615, 6.03],
  [-2176, 617, 6.14],
  [-2168, 624, 6.29],
  [-2148, 640, 6.21],
  [-2143, 645, 6.09],
  [-2137, 650, 5.774],
  [-2127, 658, 5.086],
  [-2112, 669, 3.74],
  [-2096, 684, 2.171],
  [-2078, 699, 0.514],
  [-2075, 702, 0.245],
]
export const boisRamp = [
  [-2256, 649, 0.181],
  [-2252, 644, 0.204],
  [-2240, 631, 0.763],
  [-2228, 618, 1.799],
  [-2219, 608, 2.584],
  [-2212, 601, 3.163],
]
export const canteleuSpan = [
  [-2481, 178, 0.246],
  [-2468, 183, 0.337],
  [-2460, 186, 0.634],
  [-2455, 188, 0.779],
  [-2450, 190, 0.808],
  [-2444, 193, 0.686],
  [-2437, 196, 0.423],
  [-2431, 199, 0.242],
]
// Keep the IGN axes for labels and façade surveys. Only the raised deck
// draws the surface between its abutments, with a single pair of footways.
const coveredEdges = [portSpan, canteleuSpan].map((line) => new Set(line.map(([x, z]) => x + ',' + z)))
export function onDeck({ name, points }) {
  const first = points[0].join(),
    last = points.at(-1).join()
  if (name === 'Rue des Bois Blancs')
    return [first, last].includes('-2256,649') && [first, last].includes('-2198,592')
  return name === 'Avenue de Dunkerque' && coveredEdges.some((line) => line.has(first) && line.has(last))
}

export function deckProfile(x, z) {
  if (x < -2570 || x > -2010 || z < 100 || z > 784) return
  let nearest
  for (const line of [portSpan, boisRamp, canteleuSpan]) {
    for (let i = 1; i < line.length; i++) {
      const [u, v, h] = line[i - 1],
        dx = line[i][0] - u,
        dz = line[i][1] - v
      const t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)))
      const distance = Math.hypot(x - u - dx * t, z - v - dz * t)
      if (distance < (nearest?.distance ?? 12))
        nearest = {
          distance,
          height: h + (line[i][2] - h) * t,
          edge: line === boisRamp ? 5.32 : line === portSpan ? 7.35 : 7.12,
        }
    }
  }
  return nearest
}

export function nearDeck(x, z) {
  const p = deckProfile(x, z)
  return !!p && p.distance < (p.edge < 6 ? 7.21 : 10.32)
}
