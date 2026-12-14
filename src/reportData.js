export const repository = 'RousseAddict/Lille'
export const site = 'https://rousseaddict.github.io/Lille/'
export const categories = {
  building: 'Building or façade',
  street: 'Street or public space',
  missing: 'Missing detail',
  bug: 'Display problem',
  other: 'Other improvement',
}

export function coordinates({ x, z }) {
  return [50.63715 - z / 111240, 3.0635 + x / 70750]
}

export function mapPoint(lon, lat, y = 0) {
  return { x: (lon - 3.0635) * 70750, y, z: (50.63715 - lat) * 111240 }
}

function between(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max
}

export function inCity(point) {
  return point && between(point.x, -4490, 4010) && between(point.z, -1850, 4040) && between(point.y, -50, 350)
}

function validScene({ point, pose, light }) {
  return (
    inCity(point) &&
    inCity(pose) &&
    between(pose.d, 10, 2350) &&
    between(pose.pitch, -0.16, Math.PI / 2) &&
    between(pose.angle, -3.141593, 3.141593) &&
    Number.isInteger(light) &&
    between(light, 0, 3)
  )
}

export function reportLink({ point, pose, light }) {
  const [lat, lon] = coordinates(point)
  const camera = [pose.x, pose.y, pose.z, pose.d, pose.pitch, pose.angle].map((n) => +n.toFixed(6))
  return (
    site +
    '#report=1&lat=' +
    lat.toFixed(7) +
    '&lon=' +
    lon.toFixed(7) +
    '&y=' +
    point.y.toFixed(3) +
    '&camera=' +
    camera.join(',') +
    '&light=' +
    light
  )
}

export function readScene(hash) {
  if (!hash.startsWith('#report=') || hash.length > 320) return null
  const params = new URLSearchParams(hash.slice(1))
  if (params.get('report') !== '1') return null
  const camera = params.get('camera')?.split(',')
  if (camera?.length !== 6) return null
  const values = ['lat', 'lon', 'y', 'light'].map((k) => params.get(k)).concat(camera)
  if (values.some((v) => !v || !/^-?\d+(\.\d+)?$/.test(v))) return null
  const [lat, lon, height, light, x, y, z, d, pitch, angle] = values.map(Number)
  const point = mapPoint(lon, lat, height)
  const scene = { point, pose: { x, y, z, d, pitch, angle }, light }
  return validScene(scene) ? scene : null
}

export function validReport(r) {
  return (
    !!r &&
    validScene(r) &&
    typeof r.category === 'string' &&
    Object.hasOwn(categories, r.category) &&
    typeof r.comment === 'string' &&
    r.comment.trim().length > 0 &&
    r.comment.length <= 600 &&
    !/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(r.comment) &&
    typeof r.street === 'string' &&
    /^[\p{L}\p{M}\d .·/,’'()–-]{0,96}$/u.test(r.street) &&
    typeof r.mobile === 'boolean' &&
    typeof r.revision === 'string' &&
    /^(?:[a-f0-9]{7,40}|local)$/.test(r.revision)
  )
}

export function issue(r) {
  const [lat, lon] = coordinates(r.point).map((n) => n.toFixed(6))
  const where = r.street || lat + ', ' + lon
  const bug = r.category === 'bug'
  const title = (bug ? '[Bug] ' : '[Demande d’amélioration] ') + where + ' — ' + categories[r.category]
  // Keep visitor input literal, including Markdown, mentions and GitHub issue references.
  const description = r.comment
    .trim()
    .replaceAll('@', '＠')
    .split('\n')
    .map((line) => '    ' + line)
    .join('\n')
  const body = [
    description,
    '**Repère** · ' + lat + ', ' + lon + ' · hauteur ' + r.point.y.toFixed(1) + ' m',
    '[Revoir le point dans Lille 3D](' + reportLink(r) + ')',
    'Rendu ' + (r.mobile ? 'mobile' : 'complet') + ' · ' + r.revision,
  ].join('\n\n')
  return { title, body, labels: [bug ? 'bug' : 'enhancement'] }
}
