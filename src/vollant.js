import { Frame, GROUND, LIMESTONE, FLAGS } from './geometry.js'
import { cap } from './pavilions.js'

// The axis of the bridge is offset from the centre of the circular garden.
export const well = { x: 375, z: 837.2, r: 19.7, base: -2.84, segments: 96 }
export function gateFrame(b) {
  return new Frame(b, 374.8, 833.5, -0.337)
}

// Keep the retaining wall and gravel floor in the permanent terrain, including
// while the mobile client is still streaming the monument.
export function terrain(b) {
  const { x, z, r, base, segments } = well
  const ring = Array.from({ length: segments }, (_, j) => {
    const a = (2 * Math.PI * j) / segments
    return [x + r * Math.cos(a), z + r * Math.sin(a)]
  })
  const k = 6144
  cap(
    b,
    [
      [
        [-k, -k],
        [-k, k],
        [k, k],
        [k, -k],
      ],
      ring,
    ],
    -0.04,
    0xffffff,
    GROUND,
  )
  for (let j = 0; j < segments; j++) {
    const [u, v] = ring[j],
      [m, n] = ring[(j + 1) % segments]
    b.quad([u, base, v], [m, base, n], [m, 0.106, n], [u, 0.106, v], 0x9e9282, LIMESTONE, 0, 0, 0.31, 0.54)
  }
  new Frame(b, x, z).slab(0, 0, base, 2 * r + 0.2, 2 * r + 0.2, 0xb7a388, FLAGS)
}
