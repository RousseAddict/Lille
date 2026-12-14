import { clamp, farLimit, nearLimit, overhead, wrap } from './navigation.js'

export const poseFields = ['x', 'z', 'd', 'pitch', 'angle', 'y']

// Preserve the sightlines set for each street. On nearly still shots, move
// slowly along the line of sight rather than swinging out behind a façade.
function shot(view) {
  const from = { ...view, d: clamp(view.d, nearLimit, farLimit), pitch: clamp(view.pitch, -0.16, overhead) }
  const motion = view.motion ?? { angle: 0.49 }
  const quiet = motion.d === undefined && Math.hypot(motion.angle ?? 0, motion.pitch ?? 0) < 0.1
  const duration = quiet ? 7400 : 9200
  const to = { ...from }
  for (const key of poseFields) to[key] += motion[key] ?? 0
  if (quiet && from.d > nearLimit * 1.15) to.d *= 0.91
  const velocity = {}
  for (const key of poseFields) velocity[key] = (to[key] - from[key]) / duration
  return { from, to, duration, velocity }
}

function flight(departure, arrival) {
  const from = departure.to
  const to = arrival.from
  const distance = Math.hypot(to.x - from.x, to.z - from.z)
  const turn = wrap(to.angle - from.angle)
  const zoom = Math.abs(Math.log(to.d / from.d))
  // A turn around one building may move the eye much farther than the target.
  const near = Math.min(from.d, to.d)
  const span = Math.max(distance, 2 * near * Math.sin(Math.abs(turn) / 2))
  const low = Math.min(from.y + from.d * Math.sin(from.pitch), to.y + to.d * Math.sin(to.pitch))
  const lift = clamp(span * 0.4 + Math.min(span, 55) * 0.45 - Math.max(0, low), 0, 950)
  // Allow more time to climb from street level than from an aerial view.
  const duration = 2400 + 950 * Math.log1p(distance / 150) + 1150 * Math.abs(turn)
    + 680 * zoom + 2400 * Math.log1p(lift / (2 * near))
  return { from, to, duration, turn, lift, departure, arrival }
}

// Quintic Hermite interpolation matches both speed and acceleration at
// either end of the flight. The lift also has zero slope and curvature there.
const tangent = t => t * (1 - t) ** 3 * (1 + 3 * t)
function sample(leg, t) {
  const { from, to, duration, departure, arrival } = leg
  const pose = {}
  if (!arrival) {
    for (const key of poseFields) pose[key] = from[key] + (to[key] - from[key]) * t
  } else {
    const blend = t ** 3 * (10 + t * (6 * t - 15))
    const out = tangent(t) * duration
    const into = tangent(1 - t) * duration
    for (const key of poseFields) {
      const delta = key === 'angle' ? leg.turn : to[key] - from[key]
      pose[key] = from[key] + delta * blend + (departure.velocity?.[key] ?? 0) * out - arrival.velocity[key] * into
    }
    const rise = leg.lift * (4 * t * (1 - t)) ** 3
    const height = pose.d * Math.sin(pose.pitch) + rise
    const radius = pose.d * Math.cos(pose.pitch) + rise * 0.4
    pose.pitch = clamp(Math.atan2(height, radius), -0.16, overhead)
    pose.d = clamp(Math.hypot(height, radius), nearLimit, farLimit)
  }
  pose.angle = wrap(pose.angle)
  return pose
}

export function createTour(index, count, view, approach, reduced = false) {
  const first = shot(view(index))
  const away = approach && poseFields.some(key => Math.abs(approach[key] - first.from[key]) > 0.0001)
  let leg = away && !reduced ? flight({ to: { ...approach } }, first) : first
  let elapsed = 0
  let destination = index
  return {
    index,
    reduced,
    advance(ms) {
      elapsed += ms
      // Carry the rest of the frame into the next leg, including when looping.
      while (elapsed >= leg.duration) {
        elapsed -= leg.duration
        if (leg.arrival) leg = leg.arrival
        else {
          destination = (destination + 1) % count
          const next = shot(view(destination))
          leg = reduced ? next : flight(leg, next)
        }
      }
      const t = elapsed / leg.duration
      if (!leg.arrival || t >= 0.5) this.index = destination
      return sample(leg, reduced ? 0 : t)
    },
  }
}
