import assert from 'node:assert/strict'
import { nearLimit, farLimit, overhead, wrap } from '../src/navigation.js'
import { places } from '../src/places.js'
import { createTour, poseFields } from '../src/tour.js'

// Sample complete loops, including the return to the opening viewpoint.
for (const portrait of [false, true]) {
  const view = i => portrait ? { ...places[i], ...places[i].portrait } : places[i]
  const tour = createTour(0, places.length, view)
  let last = tour.advance(0)
  let index = 0
  let changes = 0
  const step = 50
  for (let ms = 0; ms < places.length * 30000 && changes <= places.length; ms += step) {
    const pose = tour.advance(step)
    if (index !== tour.index) {
      assert.equal(tour.index, (index + 1) % places.length)
      index = tour.index
      changes++
    }
    const title = places[index].title
    assert(poseFields.every(key => Number.isFinite(pose[key])), title)
    assert(pose.d >= nearLimit && pose.d <= farLimit, title)
    assert(pose.pitch >= -0.16 && pose.pitch <= overhead, title)
    const turn = Math.abs(wrap(pose.angle - last.angle))
    const tilt = Math.abs(pose.pitch - last.pitch)
    const zoom = Math.abs(Math.log(pose.d / last.d))
    const pan = Math.hypot(pose.x - last.x, pose.z - last.z) / last.d
    assert(Math.hypot(turn, tilt, zoom, pan) > 1e-6, 'stalled at ' + title)
    assert(turn < 0.055 && tilt < 0.055 && zoom < 0.08, 'abrupt movement at ' + title)
    last = pose
  }
  assert.equal(changes, places.length + 1, 'continues after a full circuit')
}

const view = i => places[i]
const start = createTour(0, places.length, view)
const before = start.advance(9190)
const boundary = start.advance(10)
const after = start.advance(10)
const speed = boundary.angle - before.angle
assert(speed > 0 && Math.abs(after.angle - boundary.angle - speed) < 0.000001, 'carry orbit into flight')
const mid = start.advance(1450)
assert.deepEqual(start.advance(0), mid, 'pause mid-flight')
const resumed = start.advance(2100)
assert.equal(start.index, 1)
assert.deepEqual(createTour(0, places.length, view).advance(12760), resumed, 'carry fractional frames into arrival')

const manual = { ...view(1), x: 150, angle: 3.12 }
const approach = createTour(1, places.length, view, manual)
const initial = approach.advance(0)
for (const key of poseFields) assert(Math.abs(manual[key] - initial[key]) < 1e-8)
assert.notEqual(approach.advance(600).x, initial.x, 'approach from free navigation')

const reduced = createTour(0, places.length, view, manual, true)
const still = reduced.advance(0)
assert.deepEqual(reduced.advance(9199), still)
assert.equal(reduced.advance(1).x, places[1].x)
assert.equal(reduced.index, 1)
console.log('Continuous tour, camera bounds, pause, looping and reduced motion passed')
