import { issue, validReport, repository, site } from '../src/reportData.js'
import { github, installationToken } from './github.js'

const origin = new URL(site).origin
const hour = 60 * 60 * 1000
const clientWindow = 5 * 60 * 1000
const clientLimit = 15
const repositoryLimit = 40
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Expose-Headers': 'Retry-After',
  'Cache-Control': 'no-store',
}

function reply(status, data = {}) {
  return Response.json(data, { status, headers: cors })
}

async function digest(input) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path === '/health' && request.method === 'GET') return reply(env.GITHUB_APP ? 200 : 503)
    if (path !== '/reports') return reply(404)
    if (request.headers.get('Origin') !== origin) return reply(403)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return reply(405)
    if (!env.GITHUB_APP) return reply(503)
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415)
    const length = Number(request.headers.get('Content-Length'))
    if (!length || length > 8192) return reply(413)
    let report
    try {
      report = await request.json()
    } catch {
      return reply(400)
    }
    if (!validReport(report)) return reply(400)
    const inbox = env.INBOX.get(env.INBOX.idFromName(repository))
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const client = await digest(new Date().toISOString().slice(0, 10) + ip)
    return inbox.fetch('https://inbox/reports', {
      method: 'POST',
      body: JSON.stringify({ client, data: issue(report) }),
    })
  },
}

// One inbox per repository. Synchronous SQLite statements reserve a submission
// before any network call, even when two requests arrive at the same instant.
export class ReportInbox {
  constructor(ctx, env) {
    this.env = env
    this.sql = ctx.storage.sql
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, client TEXT, time INTEGER, number INTEGER)',
    )
  }

  async fetch(request) {
    const { client, data } = await request.json()
    const id = await digest(JSON.stringify(data))
    const now = Date.now()
    const sql = this.sql
    sql.exec('DELETE FROM submissions WHERE time <= ?', now - hour)
    const [previous] = sql.exec('SELECT number FROM submissions WHERE id = ?', id)
    if (previous) return previous.number ? reply(200, previous) : reply(409)
    // In each rolling window the Nth newest submission determines when a slot opens.
    const recent = [...sql.exec('SELECT time, client FROM submissions ORDER BY time DESC')]
    const personal = recent.filter((row) => row.client === client)
    const retryAt = Math.max(
      recent.length >= repositoryLimit ? recent[repositoryLimit - 1].time + hour : 0,
      personal.length >= clientLimit ? personal[clientLimit - 1].time + clientWindow : 0,
    )
    if (retryAt > now) {
      const response = reply(429)
      response.headers.set('Retry-After', String(Math.ceil((retryAt - now) / 1000)))
      return response
    }
    sql.exec('INSERT INTO submissions VALUES (?, ?, ?, NULL)', id, client, now)
    let sending = false
    try {
      const token = await installationToken(JSON.parse(this.env.GITHUB_APP))
      sending = true
      const { number } = await github('/repos/' + repository + '/issues', token, data)
      if (!Number.isSafeInteger(number) || number < 1) throw new Error('Invalid issue number')
      sql.exec('UPDATE submissions SET number = ? WHERE id = ?', number, id)
      return reply(201, { number })
    } catch (error) {
      // On an ambiguous timeout GitHub might already have published the issue.
      if (sending && !(error.status >= 400 && error.status < 500)) return reply(409)
      sql.exec('DELETE FROM submissions WHERE id = ?', id)
      return reply(502)
    }
  }
}
