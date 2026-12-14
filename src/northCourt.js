// Outline shared by surface geometry and the offline vegetation pass.
export const northCourt = [
  [-821.3, -1307.5],
  [-761.9, -1336.3],
  [-646.3, -1368.1],
  [-611.3, -1349.4],
  [-596.3, -1314.4],
  [-560, -1330],
  [-520.6, -1228.8],
  [-512.5, -1205.6],
  [-509.4, -1163.8],
  [-585, -1133.8],
  [-596.9, -1117.5],
  [-616.3, -1108.1],
  [-655, -1103.1],
  [-680.6, -1130],
  [-703.8, -1121.9],
  [-749.4, -1151.3],
  [-781.3, -1127.5],
  [-794.4, -1173.1],
  [-773.8, -1200],
  [-817.5, -1242.5],
]
export const pitch = [-913.8, -1076, -0.699]
export function landscaped(x, z) {
  const a = x - pitch[0],
    c = z - pitch[1]
  if (Math.abs(a * 0.7654 - c * 0.64346) < 59 && Math.abs(a * 0.64346 + c * 0.7654) < 39) return true
  // Keep new playing surfaces, footways and marked bays free of sampled trees.
  if (x > -904 && x < -739 && z < -1032 && z > -1168 && Math.abs(z + 1094 - 1.02 * (x + 788)) < 9.74)
    return true
  if (Math.abs(x + 606) < 16 && Math.abs(z + 219) < 11) return true
  if (Math.abs(x - 320) < 56 && Math.abs(z + 1016) < 61 && Math.abs(x - 320 + (z + 1016)) < 37) return true
  if (x < -825 || x > -505 || z < -1370 || z > -1096) return false
  let hit = false
  for (let i = 0, j = northCourt.length - 1; i < northCourt.length; j = i++) {
    const [a, b] = northCourt[i],
      [u, v] = northCourt[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) hit = !hit
  }
  return hit
}
