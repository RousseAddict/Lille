export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const nearLimit = 10
export const farLimit = 2350
export const overhead = 89.99 * Math.PI / 180

// Intersect a screen ray with the horizontal plane through the orbit centre.
// At street level the horizon can cross the screen. Limit the reach there so
// dragging above the skyline can't invert the map or cross the city in one move.
function offset({ d, pitch, angle }, { x, y }, { width, height, fov, offsetY = 0 }, zoomDistance = 0) {
  const scale = (2 * Math.tan(fov * Math.PI / 360)) / height
  const u = (x - width / 2) * scale
  const v = (y + offsetY - height / 2) * scale
  const sin = Math.sin(pitch)
  const cos = Math.cos(pitch)
  const slope = Math.max(0.34, sin)
  const depth = slope / Math.max(slope * 0.72, slope + v * cos)
  const across = u * depth * d
  // Panning stays level. Zooming follows the actual ray, even when it
  // points at a façade above the horizon instead of intersecting the map.
  const pan = (d - zoomDistance) * v * depth / slope
  const back = pan + zoomDistance * (cos - depth * (cos - v * sin))
  return {
    x: across * Math.cos(angle) + back * Math.sin(angle),
    z: back * Math.cos(angle) - across * Math.sin(angle),
    y: zoomDistance * (sin - depth * (sin + v * cos)),
  }
}

// Zoom, pan and twist share one anchor. Work from the start of the gesture
// so the result does not depend on which finger's pointermove arrived first.
export function moveMap(start, from, to, screen, zoom = 1, turn = 0) {
  const d = clamp(start.d * zoom, nearLimit, farLimit)
  const angle = turn ? wrap(start.angle + turn) : start.angle
  const a = offset(start, from, screen, start.d - d)
  const b = offset({ d, angle, pitch: start.pitch }, to, screen)
  const y = a.y ? clamp(start.y + a.y, 0.85, 160) : start.y
  return { x: start.x + (a.x - b.x), z: start.z + (a.z - b.z), y, d, angle }
}

export function pair(p, q) {
  const dx = q.x - p.x
  const dy = q.y - p.y
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, dx, dy, span: Math.hypot(dx, dy) }
}

export function isTilt(start, now) {
  const vertical = Math.abs(now.y - start.y)
  const spread = Math.hypot(now.dx - start.dx, now.dy - start.dy)
  // Allow some sideways drift and different finger speeds. A stationary
  // fingertip changes the separation by twice the midpoint travel.
  return vertical > 1.15 * Math.abs(now.x - start.x) && spread < Math.min(vertical * 1.2, start.span * 0.25 + 12)
}

export function orbit(start, dx, dy, screen) {
  const size = clamp(Math.min(screen.width, screen.height), 360, 720)
  const speed = (0.75 + 0.25 * Math.min(1, start.d / 100)) / size
  return {
    angle: dx ? wrap(start.angle - dx * 3.6 * speed) : start.angle,
    pitch: clamp(start.pitch + dy * 2.8 * speed, -0.16, overhead),
  }
}

export function movePair(start, from, to, screen, tilt) {
  if (tilt) return orbit(start, 0, to.y - from.y, screen)
  // Ignore the unstable angle of two fingertips touching each other.
  const turn = Math.min(from.span, to.span) < 12 ? 0 :
    Math.atan2(to.dy, to.dx) - Math.atan2(from.dy, from.dx)
  return moveMap(start, from, to, screen, Math.max(12, from.span) / Math.max(12, to.span), turn)
}

export function glide(pose, velocity, now) {
  const speed = Math.hypot(velocity.x, velocity.z)
  if (now - velocity.time > 80 || speed < pose.d * 0.0003) return null
  const travel = Math.min(100, pose.d * 0.2 / speed)
  return { x: pose.x + velocity.x * travel, z: pose.z + velocity.z * travel }
}
