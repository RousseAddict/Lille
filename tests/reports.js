import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { generateKeyPairSync, verify } from 'node:crypto'
import { readScene, reportLink, site, issue, validReport } from '../src/reportData.js'
import { axes } from '../src/streetAxes.js'
import { nearestStreet } from '../src/streetNames.js'
import worker, { ReportInbox } from '../reports/worker.js'

const report = {
  point: { x: 35.36, y: 17.2, z: -20.15 },
  pose: { x: 21, z: -3, y: 24.8, d: 191, pitch: 0.309, angle: -0.428 },
  street: 'Rue du Molinel',
  light: 2,
  mobile: true,
  category: 'building',
  revision: 'abcd123',
  comment: 'Deux étages de plus & un toit\n@someone [lien](https://example.org/)',
}
assert(validReport(report))
for (const [street] of axes) assert(validReport({ ...report, street }), street)
const link = reportLink(report)
assert(!link.includes('someone'))
const scene = readScene(new URL(link).hash)
assert.deepEqual(scene.pose, report.pose)
assert.equal(scene.light, 2)
for (const field of ['x', 'y', 'z']) assert(Math.abs(scene.point[field] - report.point[field]) < 0.01)
for (const invalid of [
  '#rihour',
  '#report=2',
  '#report=1&lat=NaN',
  new URL(link).hash.replace(/lat=[^&]+/, 'lat=103'),
]) {
  assert.equal(readScene(invalid), null)
}
assert(issue(report).body.includes(link))
assert(!issue(report).body.includes('@someone'))
assert.equal(issue({ ...report, category: 'bug' }).labels[0], 'bug')
assert(nearestStreet(report.point))
assert(!validReport({ ...report, point: { x: Infinity, z: 0, y: 0 } }))

const sql = new DatabaseSync(':memory:')
const storage = {
  sql: {
    exec(query, ...args) {
      return sql.prepare(query).all(...args)
    },
  },
}
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const env = {
  GITHUB_APP: JSON.stringify({
    installation: 100,
    clientId: 'test',
    key: privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'),
  }),
}
const inbox = new ReportInbox({ storage }, env)
env.INBOX = {
  idFromName: (name) => name,
  get: () => ({ fetch: (...args) => inbox.fetch(new Request(...args)) }),
}
const origin = new URL(site).origin
function post(data, from = origin, ip = '192.0.2.1') {
  const body = JSON.stringify(data)
  return worker.fetch(
    new Request('https://example.org/reports', {
      method: 'POST',
      body,
      headers: {
        Origin: from,
        'CF-Connecting-IP': ip,
        'Content-Type': 'application/json',
        'Content-Length': String(Buffer.byteLength(body)),
      },
    }),
    env,
  )
}
const original = globalThis.fetch
const realNow = Date.now
let writes = 0,
  failure
globalThis.fetch = async (url, { headers, body }) => {
  if (url === 'https://api.github.com/app/installations/100/access_tokens') {
    const [header, claims, sig] = headers.Authorization.slice(7).split('.')
    assert(verify('RSA-SHA256', Buffer.from(header + '.' + claims), publicKey, Buffer.from(sig, 'base64url')))
    assert.deepEqual(JSON.parse(body), { repositories: ['Lille'], permissions: { issues: 'write' } })
    return Response.json({ token: 'temporary' })
  }
  assert.equal(url, 'https://api.github.com/repos/RousseAddict/Lille/issues')
  assert.equal(headers.Authorization, 'Bearer temporary')
  assert.deepEqual(Object.keys(JSON.parse(body)).sort(), ['body', 'labels', 'title'])
  writes++
  if (failure === 'timeout') throw new Error('timeout')
  if (failure) return new Response(null, { status: failure })
  return Response.json({ number: 42 }, { status: 201 })
}
try {
  assert.equal((await post(report, 'https://elsewhere.com')).status, 403)
  for (const data of [
    { comment: ' ' },
    { street: '@org' },
    { category: 'constructor' },
    { comment: 'a'.repeat(601) },
    { point: { x: 50000, z: 2, y: 0 } },
    { pose: { ...report.pose, pitch: 4 } },
    { light: 4 },
  ]) {
    assert.equal((await post({ ...report, ...data })).status, 400)
  }
  const both = await Promise.all([post(report), post(report)])
  assert.equal(writes, 1)
  assert(both.some((r) => r.status === 201))
  assert.deepEqual(await (await post(report)).json(), { number: 42 })
  assert.equal(writes, 1)
  failure = 403
  const retry = { ...report, comment: 'retry' }
  assert.equal((await post(retry)).status, 502)
  failure = null
  assert.equal((await post(retry)).status, 201)
  failure = 'timeout'
  const slow = { ...report, comment: 'slow' }
  assert.equal((await post(slow)).status, 409)
  assert.equal((await post(slow)).status, 409)
  assert.equal(writes, 4)
  failure = null
  const start = realNow() + 3600000
  let now = start
  Date.now = () => now
  const submit = (i, ip) => post({ ...report, comment: 'location ' + i }, origin, ip)
  async function limited(response, seconds) {
    assert.equal(response.status, 429)
    assert.equal(response.headers.get('Retry-After'), String(seconds))
    assert.equal(response.headers.get('Access-Control-Expose-Headers'), 'Retry-After')
  }
  for (let i = 0; i < 15; i++) assert.equal((await submit(i)).status, 201)
  await limited(await submit(15), 300)
  assert.equal((await submit(0)).status, 200)
  assert.equal(writes, 19)
  assert.equal((await submit(16, '192.0.2.2')).status, 201)
  now += 299001
  await limited(await submit(15), 1)
  now = start + 300000
  assert.equal((await submit(15)).status, 201)
  assert.equal((await submit(0)).status, 200)

  // Fill the repository window. It opens later than the last client's window.
  for (let i = 17; i < 25; i++) assert.equal((await submit(i)).status, 201)
  for (let i = 25; i < 40; i++) assert.equal((await submit(i, '192.0.2.3')).status, 201)
  await limited(await submit(40, '192.0.2.3'), 3300)
  await limited(await submit(40, '192.0.2.4'), 3300)
  assert.equal(writes, 44)
  now = start + 3600000
  assert.equal((await submit(40)).status, 201)
  console.log('Report links, GitHub authentication, validation, deduplication and rate limits passed')
} finally {
  Date.now = realNow
  globalThis.fetch = original
  sql.close()
}
