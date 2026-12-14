const MiB = 1024 * 1024
export const standard = {
  budget: 22 * MiB, parallel: 3, radius: 128, shadow: 896, pixels: 650000, ratio: 1.5,
  aerial: 1024, signs: 0.5, atlas: 448, texture: 640, ground: 768, folder: 'standard',
}
export const light = {
  budget: 16 * MiB, parallel: 2, radius: 100, shadow: 640, pixels: 380000, ratio: 1.25,
  aerial: 768, signs: 0.375, atlas: 320, texture: 512, ground: 512, folder: 'light',
}

export const ultra = {
  budget: 10 * MiB, parallel: 1, radius: 76, shadow: 1, pixels: 230000, ratio: 1,
  aerial: 512, signs: 0.25, atlas: 224, texture: 384, ground: 384, folder: 'ultra',
}

export function mobileQuality({ deviceMemory, hardwareConcurrency, connection }) {
  if (deviceMemory <= 2 || hardwareConcurrency <= 2) return ultra
  // WebKit can report four logical processors even on faster phones.
  // Let measured frame times guide further reductions during navigation.
  return connection?.saveData || deviceMemory <= 4 ? light : standard
}
