// One-time owner setup. Keep the GitHub App key in memory until Wrangler
// accepts it on stdin. Never print the GitHub responses or write a key file.
import { createServer } from 'node:http'
import { createPrivateKey, randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { repository, site } from '../src/reportData.js'
import { appToken, github, installationToken } from './github.js'

const state = randomUUID()
const path = '/' + randomUUID()
let base,
  app,
  busy = false
const server = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; form-action https://github.com",
  )
  const url = new URL(req.url, base)
  if (req.method !== 'GET' || req.headers.host !== new URL(base).host || busy) return res.writeHead(403).end()
  if (url.pathname === path && !app) {
    const manifest = {
      name: 'Lille 3D Reports ' + state.slice(0, 5),
      url: site,
      redirect_url: base + path + '/callback',
      public: false,
      hook_attributes: { url: 'https://lille-reports.ntechcorporation.workers.dev/webhook', active: false },
      default_permissions: { issues: 'write' },
      description: 'Publie les signalements de la carte Lille 3D dans RousseAddict/Lille.',
    }
    return res.end(
      '<h1>Lille 3D</h1><p>Connecte-toi sur GitHub avec RousseAddict. Crée l’application privée, puis sélectionne uniquement RousseAddict/Lille.</p>' +
        '<form method="post" action="https://github.com/settings/apps/new?state=' +
        state +
        '">' +
        '<input type="hidden" name="manifest" value="' +
        JSON.stringify(manifest).replaceAll('"', '&quot;') +
        '"><button>Configurer sur GitHub</button></form>',
    )
  }
  if (
    url.pathname !== path + '/callback' ||
    url.searchParams.get('state') !== state ||
    !url.searchParams.get('code')
  ) {
    return res.writeHead(404).end()
  }
  busy = true
  try {
    const code = encodeURIComponent(url.searchParams.get('code'))
    app = await github('/app-manifests/' + code + '/conversions', '', {})
    if (
      app.owner.login.toLowerCase() !== repository.split('/')[0].toLowerCase() ||
      app.permissions.issues !== 'write' ||
      app.public ||
      !/^[a-z0-9-]+$/.test(app.slug)
    ) {
      throw new Error('Unexpected app')
    }
    res.writeHead(303, { Location: 'https://github.com/apps/' + app.slug + '/installations/new' }).end()
    server.close()
    console.log('App registered. Waiting for installation on ' + repository)
    await install()
  } catch (error) {
    if (!res.headersSent)
      res.writeHead(400).end('Configuration impossible. Vérifie le compte GitHub et réessaie.')
    console.error('Setup incomplete', error.status || 'Check app owner, installation and Wrangler login.')
    process.exitCode = 1
    server.close()
  }
})
server.listen(0, '127.0.0.1', () => {
  base = 'http://127.0.0.1:' + server.address().port
  console.log('Open this one-time setup page in the owner’s browser:', base + path)
})
setTimeout(() => process.exit(1), 15 * 60 * 1000).unref()

async function install() {
  const credentials = {
    clientId: app.client_id,
    key: createPrivateKey(app.pem).export({ type: 'pkcs8', format: 'der' }).toString('base64'),
  }
  for (;;) {
    await new Promise((done) => setTimeout(done, 5000))
    try {
      const installation = await github('/repos/' + repository + '/installation', await appToken(credentials))
      if (installation.repository_selection !== 'selected') {
        console.log('Choose only ' + repository + ' in the installation settings.')
        continue
      }
      const access = await github(
        '/app/installations/' + installation.id + '/access_tokens',
        await appToken(credentials),
        { permissions: { issues: 'write' } },
      )
      const { total_count, repositories } = await github('/installation/repositories', access.token)
      if (total_count !== 1 || repositories[0]?.full_name.toLowerCase() !== repository.toLowerCase()) {
        console.log('Choose only ' + repository + ' in the installation settings.')
        continue
      }
      credentials.installation = installation.id
      await installationToken(credentials)
      break
    } catch (error) {
      if (error.status !== 404) throw error
    }
  }
  const result = spawnSync('wrangler', ['secret', 'put', 'GITHUB_APP'], {
    cwd: new URL('.', import.meta.url),
    input: JSON.stringify(credentials),
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  if (result.status !== 0) throw new Error('Worker secret not set')
  console.log('GitHub installation verified. Worker secret set.')
}
