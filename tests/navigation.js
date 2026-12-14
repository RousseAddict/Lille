import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { moveMap, orbit, pair, isTilt, movePair, glide, nearLimit, farLimit, overhead } from '../src/navigation.js'

const screen = { width: 390, height: 844, fov: 42 }
const pose = { x: -39, z: 161, y: 7, d: 150, angle: -1.1, pitch: 0.65 }
const centre = { x: 195, y: 422 }
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-7, actual + ' differs from ' + expected)

// Check the anchor against the actual perspective projection, independently
// of the gesture maths, for a wheel zoom and a moving two-finger midpoint.
function project({ x, y, z, d, angle, pitch }, target, offsetY = 0) {
  const camera = new PerspectiveCamera(screen.fov, screen.width / screen.height, 0.9, 5000)
  if (offsetY) camera.setViewOffset(screen.width, screen.height, 0, offsetY, screen.width, screen.height)
  const radius = d * Math.cos(pitch)
  camera.position.set(x + radius * Math.sin(angle), y + d * Math.sin(pitch), z + radius * Math.cos(angle))
  camera.lookAt(x, y, z)
  camera.updateMatrixWorld()
  const p = target.clone().project(camera)
  return { x: (1 + p.x) * screen.width / 2, y: (1 - p.y) * screen.height / 2 }
}

// A raised address pin should still be the anchor when pinching over it.
const address = new Vector3(pose.x, 1.6, pose.z)
const raised = project(pose, address, 108)
const anchored = moveMap(pose, raised, raised, { ...screen, offsetY: 108 }, 0.75)
const zoomed = project({ ...pose, ...anchored }, address, 108)
close(zoomed.x, raised.x)
close(zoomed.y, raised.y)

for (const pitch of [-0.1, 0, 0.309, 0.65, overhead]) {
  const start = { ...pose, pitch }
  const target = new Vector3(-34, pitch < 0.4 ? 24 : start.y, 145)
  const point = project(start, target)
  const zoom = moveMap(start, point, point, screen, 0.7)
  const projected = project({ ...start, ...zoom }, target)
  close(projected.x, point.x)
  close(projected.y, point.y)
  if (pitch < 0.4) continue
  const from = pair({ x: point.x - 50, y: point.y }, { x: point.x + 50, y: point.y })
  const to = pair({ x: 120, y: 460 }, { x: 280, y: 550 })
  assert(!isTilt(from, to))
  const result = movePair(start, from, to, screen, false)
  const shifted = project({ ...start, ...result }, target)
  close(shifted.x, to.x)
  close(shifted.y, to.y)
  close(result.angle, start.angle + Math.atan2(90, 160))
  close(result.d, start.d * from.span / to.span)
}

const from = pair({ x: 80, y: 400 }, { x: 250, y: 400 })
const up = pair({ x: 85, y: 340 }, { x: 248, y: 330 })
assert(isTilt(from, up))
assert(isTilt(from, pair({ x: 104, y: 365 }, { x: 275, y: 324 })), 'uneven upward swipe')
assert(!isTilt(from, pair({ x: 80, y: 400 }, { x: 250, y: 375 })), 'one finger stationary')
assert(!isTilt(from, pair({ x: 50, y: 400 }, { x: 220, y: 400 })))
assert(!isTilt(from, pair({ x: 80, y: 350 }, { x: 250, y: 450 })))
const tilt = movePair(pose, from, up, screen, true)
assert(tilt.pitch < pose.pitch)
assert.equal(tilt.angle, pose.angle)
assert.equal(orbit(pose, 0, 900, screen).pitch, overhead)
assert.equal(orbit(pose, 0, -900, screen).pitch, -0.16)
assert.equal(moveMap(pose, centre, centre, screen, 50).d, farLimit)
assert.equal(moveMap(pose, centre, centre, screen, 0).d, nearLimit)
const collapsed = movePair(pose, from, pair(centre, centre), screen, false)
assert.equal(collapsed.angle, pose.angle)
assert(Number.isFinite(collapsed.d))

for (const pitch of [-0.16, 0, 0.1, 0.34, overhead]) {
  const start = { ...pose, pitch, angle: 0 }
  const shifted = moveMap(start, { x: 130, y: 0 }, { x: 130, y: 20 }, screen)
  assert(shifted.z < start.z && shifted.z > start.z - 0.1 * start.d)
  const drag = (d) => moveMap({ ...start, d }, centre, { x: 235, y: centre.y }, screen).x - start.x
  close(drag(30) * 10, drag(300))
}

const velocity = { x: 0.4, z: 0.3, time: 500 }
assert.equal(glide(pose, velocity, 610), null)
assert.equal(glide(pose, { ...velocity, x: 0, z: 0 }, 510), null)
const target = glide(pose, velocity, 510)
close(Math.hypot(target.x - pose.x, target.z - pose.z), pose.d * 0.2)
console.log('Map anchors, rotation, tilt, street-level pan and inertia passed')
