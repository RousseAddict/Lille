// Shared UV layout for the desktop canvases and prepacked phone textures.
// The 512 px square at (2048, 3072) is reserved for the clock.
export const aerialTiles = [
  ['westOrtho', 0, 0, 2048, 2048],
  ['portOrtho', 2048, 0, 2048, 2048],
  ['fivesOrtho', 0, 2048, 2048, 2048],
  ['southOrtho', 2048, 2048, 2048, 1024],
  ['chuOrtho', 2560, 3072, 1536, 1024],
]

export function architectureTiles(width) {
  return ['quartier', 'civic', 'boutiques', 'flandre', 'boulevards', 'esquermes'].map((file, i) =>
    [file, (i % 3) * width, Math.floor(i / 3) * width, width, width])
}
