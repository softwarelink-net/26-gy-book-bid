import type { AuthUser, Env, JwtPayload, Role } from './types'

const DEMO_PASSWORDS: Record<string, string> = {
  admin: 'Admin@2026',
  librarian: 'Book@2026',
  reader: 'Read@2026',
  leader: 'Leader@2026',
}

function b64url(data: ArrayBuffer | string): string {
  const bytes =
    typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data)
  let str = ''
  bytes.forEach((b) => {
    str += String.fromCharCode(b)
  })
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(str: string): string {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4))
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad
  return atob(b64)
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  return b64url(sig)
}

export async function signJwt(user: AuthUser, secret: string, ttlSec = 86400): Promise<string> {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const now = Math.floor(Date.now() / 1000)
  const payload: JwtPayload = {
    ...user,
    iat: now,
    exp: now + ttlSec,
  }
  const body = b64url(JSON.stringify(payload))
  const sig = await hmacSign(secret, `${header}.${body}`)
  return `${header}.${body}.${sig}`
}

export async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  try {
    const [header, body, sig] = token.split('.')
    if (!header || !body || !sig) return null
    const expected = await hmacSign(secret, `${header}.${body}`)
    if (expected !== sig) return null
    const payload = JSON.parse(b64urlDecode(body)) as JwtPayload
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function verifyDemoPassword(username: string, password: string): boolean {
  return DEMO_PASSWORDS[username] === password
}

export function corsHeaders(origin?: string | null): HeadersInit {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

export function json(data: unknown, status = 200, extra: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extra,
    },
  })
}

export function maskPhone(phone: string, enabled: boolean): string {
  if (!enabled || !phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

export async function writeAudit(
  env: Env,
  opts: {
    user_id?: string
    username?: string
    action_name: string
    target_isbn?: string
    ip_address?: string
    request_uri: string
    status_code: number
  },
): Promise<void> {
  try {
    await env.Allworld.prepare(
      `INSERT INTO gybook_audit_logs (id, user_id, username, action_name, target_isbn, ip_address, request_uri, status_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        `aud-${crypto.randomUUID()}`,
        opts.user_id || null,
        opts.username || null,
        opts.action_name,
        opts.target_isbn || null,
        opts.ip_address || null,
        opts.request_uri,
        opts.status_code,
      )
      .run()
  } catch {
    // audit best-effort
  }
}

export function requireRoles(user: AuthUser, roles?: Role[]): boolean {
  if (!roles || roles.length === 0) return true
  return roles.includes(user.role)
}
