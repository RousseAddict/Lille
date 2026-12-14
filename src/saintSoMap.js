// IGN BD TOPO, elevated section from the Grand Palais ramp to the
// existing Porte de Douai model. The local height is relative to street level.
export const saintSoLine = [
  [919, 1072],
  [931, 1097],
  [945, 1125],
  [952, 1142],
  [959, 1155],
  [965, 1168],
  [974, 1185],
  [977, 1195],
  [986, 1222],
  [1001, 1277],
  [1011, 1317],
  [1020, 1350],
  [1030, 1388],
  [1041, 1434],
  [1050, 1467],
  [1065, 1515],
  [1076, 1548],
  [1093, 1601],
  [1103, 1640],
  [1106, 1662],
  [1108, 1680],
  [1108, 1696],
  [1107, 1710],
  [1104, 1727],
  [1096, 1760],
  [1081, 1814],
  [1073, 1844],
  [1058, 1881],
  [1045, 1904],
  [1025, 1935],
  [999, 1969],
  [975, 1992],
  [954, 2010],
]
export const platform = [1088, 1789, Math.atan2(54, -15)]
// Park outline fitted to the city plan's three gates. Keep this mask in
// sync with the new planting so the old aerial canopy stays off the paths.
export const parkOutline = [
  [887, 1121],
  [927, 1101],
  [958, 1116],
  [1059, 1165],
  [1093, 1175],
  [1117, 1170],
  [1145, 1243],
  [1069, 1269],
  [1045, 1336],
  [1077, 1460],
  [967, 1459],
  [963, 1428],
  [944, 1367],
  [903, 1238],
  [883, 1199],
  [845, 1191],
  [855, 1171],
  [899, 1171],
  [899, 1131],
  [887, 1131],
]

export function onSite(x, z) {
  if (x < 435 || x > 1150 || z < 1090 || z > 2010) return false
  if (
    z < 1463 &&
    x > 440 &&
    x < 1060 &&
    z > 1175 &&
    z < 1377 + 0.081 * (x - 435) &&
    x > 440 + Math.max(0, z - 1320) * 0.86
  )
    return true
  if (x > 859 && z < 1462 && z > 1102 + 0.42 * (x - 927) && x < 1113 + 0.29 * (z - 1180) && x < 1150)
    return true
  for (let j = 1; j < saintSoLine.length; j++) {
    const [x0, z0] = saintSoLine[j - 1],
      [x1, z1] = saintSoLine[j]
    if (z < z0 || z > z1) continue
    return Math.abs(x - x0 - ((x1 - x0) * (z - z0)) / (z1 - z0)) < (Math.abs(z - 1789) < 34 ? 14 : 9)
  }
  return false
}
