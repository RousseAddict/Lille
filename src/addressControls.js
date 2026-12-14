import { Vector3 } from 'three'
import { compact } from './touch.js'
import { destinationControls } from './destination.js'
export { getAddresses } from './destination.js'

export function addressControls(clear) {
  const pin = document.getElementById('addressPin')
  const projection = new Vector3()
  const controls = destinationControls(clear)
  return Object.assign(controls, {
    draw(camera, centred) {
      const current = controls.current
      const view = camera.view
      if (view?.enabled && (!current || !compact.matches || view.fullWidth !== innerWidth || view.fullHeight !== innerHeight))
        camera.clearViewOffset()
      if (!current) return
      const project = () => projection.set(current.x, current.number ? 1.6 : 0.35, current.z).project(camera)
      project()
      // Shift the projection, not the target or zoom. Keep it fixed once the
      // user starts exploring so dragging can still move the pin off screen.
      if (centred && compact.matches) {
        const offset = view?.enabled ? view.offsetY : 0
        const bottom = (1 - projection.y) * innerHeight / 2 + offset
        const shift = Math.max(0, Math.ceil(bottom + 16 - document.getElementById('viewPanel').getBoundingClientRect().top))
        if (shift !== offset) {
          if (shift) camera.setViewOffset(innerWidth, innerHeight, 0, shift, innerWidth, innerHeight)
          else camera.clearViewOffset()
          project()
        }
      }
      const { x, y, z } = projection
      pin.hidden = z < -1 || z > 1 || Math.abs(x) > 1 || Math.abs(y) > 1
      pin.style.left = (1 + x) * 50 + '%'
      pin.style.top = (1 - y) * 50 + '%'
    },
  })
}
