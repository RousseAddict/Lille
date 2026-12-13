import { repository } from '../src/reportData.js'

function base64url(data) {
  return btoa(data).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export async function appToken({ clientId, key }) {
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64url(JSON.stringify({ iat: now - 60, exp: now + 300, iss: clientId }))
  const token = header + '.' + claims
  const privateKey = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(atob(key), (c) => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const bytes = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(token))
  return token + '.' + base64url(String.fromCharCode(...new Uint8Array(bytes)))
}

export async function github(path, token, body) {
  const response = await fetch('https://api.github.com' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'User-Agent': 'Lille-3D-Reports',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw Object.assign(new Error('GitHub request rejected'), { status: response.status })
  return response.json()
}

export async function installationToken(app) {
  const { token } = await github(
    '/app/installations/' + app.installation + '/access_tokens',
    await appToken(app),
    {
      repositories: [repository.split('/')[1]],
      permissions: { issues: 'write' },
    },
  )
  if (!token) throw new Error('GitHub token unavailable')
  return token
}
