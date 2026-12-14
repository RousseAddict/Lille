import { axes } from './streetAxes.js'
import { sash } from './stonework.js'
import { Frame, ROAD, SETTS, ZINC } from './geometry.js'

// Keep the shared coordinates of Rue Neuve, Place Saint-Nicolas and Rue de Béthune.
// Further south Jean Sans Peur continues through the junction at Ratisbonne.
const names = new Set([
  'Rue Neuve',
  'Place Saint-Nicolas',
  'Rue Saint-Nicolas',
  'Rue du Sec-Arembault',
  'Rue des Tanneurs',
  'Rue Détournée',
  'Rue Pierre Mauroy',
  'Rue du Molinel',
  'Rue Saint-Genois',
  'Rue Louis Niquet',
  'Rue Schepers',
  'Rue du Priez',
  'Rue des Ponts de Comines',
  'Rue Sainte-Anne',
  'Rue de la Rivierette',
  'Rue de la Vieille Comedie',
  'Rue des Augustins',
  'Parvis Saint-Maurice',
  'Rue Georges Maertens',
  'Rue Pierre Dupont',
  'Rue Jean Sans Peur',
  'Square Morisson',
  'Rue de l’Hôpital Militaire',
  'Rue de la Piquerie',
  'Rue Gombert',
  'Rue des Fosses',
  'Rue du Court Debout',
  'Rue d’Amiens',
  'Rue du Bleu Mouton',
  'Rue du Palais Rihour',
  'Rue du Vert Bois',
  'Rue des Deux Épées',
  'Rue de Pas',
  'Rue du Nouveau Siècle',
  'Rue des Poissonceaux',
  'Place Pierre Mendès France',
  'Rue Saint-Étienne',
  'Rue Chambre des Comptes',
  'Rue Thiers',
  'Place Maurice Schumann',
  'Rue des Bouchers',
  'Cour du Mulet',
  'Cour du Pourpoint d’Or',
])
export const centralLanes = []
for (const [name, lines] of axes) {
  if (!names.has(name)) continue
  const pedestrian =
    /Neuve|Nicolas|Sec-Arembault|Tanneurs|Détournée|Parvis|Vieille Comedie|Rivierette|Fosses|Rihour|Poissonceaux|Nouveau Siècle|Mendès|Cour du|Deux Épées/.test(
      name,
    )
  for (const [, ...xy] of lines) {
    const points = Array.from({ length: xy.length / 2 }, (_, i) => xy.slice(i * 2, i * 2 + 2))
    if (points.some(([x, z]) => x < -635 || x > 490 || z < -195 || z > 780)) continue
    if (name === 'Rue Pierre Mauroy' && points[0][1] > 390) continue
    centralLanes.push({
      name,
      points,
      group: 'retail',
      radii: pedestrian ? [2.26, 5.81, SETTS] : [name === 'Rue du Molinel' ? 3.62 : 2.54, 6.75, ROAD],
    })
  }
}

// BD TOPO gives 5.7 m of structure at a roof elevation 13 m above
// grade. The orthophoto shows a single narrow span between the two blocks.
export function passerelle(b) {
  const f = new Frame(b, 90.38, 118.79, -0.666)
  const w = 3.72,
    d = 6.81,
    h = 7.3
  const metal = 0x4d5457
  f.box(0, 0, h, w, d, 0.32, metal)
  f.box(0, 0, h + 0.31, w - 0.18, d, 5.2, 0xbdbeb7)
  f.box(0, 0, 12.5, w + 0.16, d, 0.5, 0x838b90, ZINC)
  for (let i = -3; i <= 3; i++) f.box(i * 0.52, 0, 13, 0.044, d, 0.041, 0xaabcbd)
  for (const s of [-1, 1]) {
    const g = f.shift((s * w) / 2, 0, (-s * Math.PI) / 2)
    for (const y of [7.67, 10.12]) {
      sash(g, 0, 0.027, y + 0.24, 5.71, 1.91, 0x364955, 0xd7d5cc, 7, 2)
      for (let i = -3; i <= 3; i++) g.box(i * 0.918, 0.063, y + 0.11, 0.092, 0.184, 2.21, metal)
      g.box(0, 0.03, y - 0.05, d, 0.32, 0.19, metal)
    }
    g.box(0, 0.03, 12.35, d, 0.38, 0.23, metal)
    for (const u of [-2.97, 2.97]) g.box(u, 0.015, 7.02, 0.45, 0.38, 5.66, 0xbcb5a8)
    f.box(s * 1.38, 0, h - 0.055, 0.083, 5.39, 0.06, 0xffe6ab)
  }
}
