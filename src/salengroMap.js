import { ROAD, SETTS } from './geometry.js'

// The IGN address network still contains the eastern half of the old roundabout.
// These paths trace the rebuilt carriageway on the west side, including the
// common nodes with the retained side streets. Coordinates are in local metres.
const mauroy = [
  [319, 390],
  [320, 397],
  [320, 404],
  [322, 414],
  [325, 487],
  [326, 500],
  [334, 546],
  [336, 564],
  [337, 571],
  [341, 595],
  [342, 599],
  [356, 685],
  [367, 754],
  [368.6, 767],
  [368.7, 772],
  [368.1, 776.9],
  [367, 780],
  [365.4, 783.5],
  [361, 793],
]
const vollant = [
  mauroy.at(-1),
  [348, 820.9],
  [346.4, 824.8],
  [345.1, 829.1],
  [344.3, 834],
  [344, 840],
  [344.6, 845.4],
  [345.8, 850],
  [347.7, 854.5],
  [350.2, 858.4],
  [353.5, 862.2],
  [357.3, 865.1],
  [361.4, 867.8],
  [366.8, 870.5],
  [370.1, 872.4],
  [372.4, 874.1],
  [374.2, 876.8],
  [375.8, 880],
  [376.9, 883.9],
  [377.5, 887],
]
const reduit = [
  [450, 823],
  [458, 821],
  [494, 811],
  [550, 794],
  [572, 787],
  [639, 766],
]
const moliere = [
  [451, 982],
  [450, 937],
  [451, 867],
  [450, 838],
  [450, 832],
  [450, 823],
]
const denain = [
  [284, 847],
  [288, 845],
  [318, 841],
  [335, 840],
  [340, 840],
  [344, 840],
]
const entry = (name, points, r, w, mat = ROAD) => ({
  name,
  points,
  radii: [r, w, mat],
  group: 'local',
  kerb: 0.212,
})
export const civicStreets = [
  entry('Rue Pierre Mauroy', mauroy, 3.08, 8.6),
  entry('Place Simon Vollant', vollant, 3.08, 7.2, SETTS),
  entry('Rue de Denain', denain, 2.26, 6.1),
  entry('Rue du Reduit', reduit, 2.63, 7.4),
  entry('Rue Moliere', moliere, 2.46, 6.13),
  entry(
    'Rue de Rocroy',
    [
      [419, 830],
      [450, 823],
    ],
    1.64,
    4.11,
    SETTS,
  ),
  entry(
    'Rue Gustave Delory',
    [
      [317, 398],
      [320, 397],
    ],
    2.39,
    4.2,
  ),
]
const names = new Set(['Place Roger Salengro', ...civicStreets.map((s) => s.name)])
export function replacedStreet({ name, points }) {
  if (name === 'Rue Gustave Delory') return false
  // Keep namesakes outside the district, including Rue Molière in Fives.
  return names.has(name) && points.every(([x, z]) => x >= 280 && x <= 640 && z >= 390 && z <= 985)
}
